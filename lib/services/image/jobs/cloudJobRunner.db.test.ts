import { beforeEach, expect, test, vi } from "vitest";
import { ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  createUser,
  creditsOf,
  pngResult,
  resetImageJobState,
} from "@/test/db/factories";
import { cloudJobRunner } from "./cloudJobRunner";
import { runCloudModel } from "./cloudRunners";
import {
  StaleImageJobError,
  imageJobService,
  type ImageRunResult,
} from "./imageJobService";
import { GenerationFailedError } from "./localServer";

// 실제 OpenAI·Google을 부르지 않고 결과를 정해 준다. 오류 클래스는 모킹하지 않은
// ./localServer에서 가져와야 cloudJobRunner의 instanceof 분기가 맞는다.
vi.mock("./cloudRunners", () => ({ runCloudModel: vi.fn() }));

const COST = DEFAULT_CREDIT_SETTINGS.dallE3;

const submit = (userId: number) =>
  cloudJobRunner.submit({
    userId,
    model: Model.DALL_E_3,
    prompt: "노을 진 해변",
    ratio: ImageRatio.RATIO_1_1,
    categorySlugs: [],
  });

/** submit은 생성을 기다리지 않고 돌아온다. 백그라운드 실행이 끝나 RUNNING을 벗어날 때까지 기다린다. */
const waitUntilFinished = (id: number) =>
  vi.waitFor(
    async () => {
      const job = await prisma.imageJob.findUniqueOrThrow({ where: { id } });
      if (job.status === ImageJobStatus.RUNNING) throw new Error("실행 중");
      return job;
    },
    { timeout: 10_000, interval: 50 },
  );

beforeEach(async () => {
  await resetImageJobState();
  vi.mocked(runCloudModel).mockReset();
});

test("생성에 성공하면 이미지를 저장하고 크레딧은 쓴 것으로 둔다", async () => {
  vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
  const user = await createUser(100);

  const dto = await submit(user.id);
  expect(dto.status).toBe(ImageJobStatus.RUNNING);
  const job = await waitUntilFinished(dto.id);

  expect(job.status).toBe(ImageJobStatus.SUCCEEDED);
  expect(job.imageId).not.toBeNull();
  expect(await creditsOf(user.id)).toBe(100 - COST);
  expect(runCloudModel).toHaveBeenCalledWith({
    model: Model.DALL_E_3,
    prompt: "노을 진 해변",
    ratio: ImageRatio.RATIO_1_1,
  });
});

test("공급자가 거절하면 그 메시지로 실패하고 환불한다", async () => {
  vi.mocked(runCloudModel).mockRejectedValue(
    new GenerationFailedError("요청이 안전 정책에 걸렸습니다."),
  );
  const user = await createUser(100);

  const job = await waitUntilFinished((await submit(user.id)).id);

  expect(job.status).toBe(ImageJobStatus.FAILED);
  expect(job.error).toBe("요청이 안전 정책에 걸렸습니다.");
  expect(await creditsOf(user.id)).toBe(100);
});

test("예상하지 못한 오류는 내부 메시지를 숨기고 실패·환불한다", async () => {
  vi.mocked(runCloudModel).mockRejectedValue(new Error("socket hang up"));
  const user = await createUser(100);

  const job = await waitUntilFinished((await submit(user.id)).id);

  expect(job.status).toBe(ImageJobStatus.FAILED);
  expect(job.error).toBe("이미지 생성 중 오류가 발생했습니다.");
  expect(await creditsOf(user.id)).toBe(100);
});

test("재시작 복구가 먼저 실패 처리한 작업은 결과를 버리고 두 번 환불하지 않는다", async () => {
  let release!: (result: ImageRunResult) => void;
  vi.mocked(runCloudModel).mockImplementation(
    () => new Promise((resolve) => (release = resolve)),
  );
  const complete = vi.spyOn(imageJobService, "complete");
  const user = await createUser(100);

  const dto = await submit(user.id);
  await vi.waitFor(() => expect(runCloudModel).toHaveBeenCalled());
  // 생성이 도는 동안 프로세스가 다시 떴다고 본다. 기준 시각을 미래로 주면 이 작업도 "이전 프로세스" 것이다.
  await imageJobService.recoverInterrupted(new Date(Date.now() + 60_000));
  expect(await creditsOf(user.id)).toBe(100);

  release(await pngResult());
  await vi.waitFor(() =>
    expect(complete.mock.settledResults[0]?.type).toBe("rejected"),
  );

  expect(complete.mock.settledResults[0]?.value).toBeInstanceOf(
    StaleImageJobError,
  );
  const job = await prisma.imageJob.findUniqueOrThrow({
    where: { id: dto.id },
  });
  expect(job.status).toBe(ImageJobStatus.FAILED);
  expect(job.imageId).toBeNull();
  expect(
    await prisma.generatedImage.count({ where: { userId: user.id } }),
  ).toBe(0);
  expect(await creditsOf(user.id)).toBe(100);
  complete.mockRestore();
});
