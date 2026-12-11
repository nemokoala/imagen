import { beforeEach, describe, expect, test, vi } from "vitest";
import { ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { llmService } from "@/lib/services/llmService";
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
// 프롬프트 보정 LLM(Gemini·Ollama)을 부르지 않고 결과를 정해 준다.
vi.mock("@/lib/services/llmService", () => ({
  llmService: {
    isPromptEnhanceEnabled: vi.fn(),
    enhancePrompt: vi.fn(),
    enhanceEditInstruction: vi.fn(),
  },
}));

const COST = DEFAULT_CREDIT_SETTINGS.dallE3;

const submit = (userId: number, enhancePrompt?: boolean) =>
  cloudJobRunner.submit({
    userId,
    model: Model.DALL_E_3,
    prompt: "노을 진 해변",
    ratio: ImageRatio.RATIO_1_1,
    categorySlugs: [],
    enhancePrompt,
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
  // 관리자 프롬프트 보정 스위치는 기본(켜짐)으로 둔다.
  vi.mocked(llmService.isPromptEnhanceEnabled)
    .mockReset()
    .mockResolvedValue(true);
  vi.mocked(llmService.enhancePrompt).mockReset();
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

describe("프롬프트 보정", () => {
  const ENHANCED = "붉은 노을이 번지는 해변, 잔잔한 파도와 따뜻한 역광";

  const imageOf = async (imageId: number | null) =>
    prisma.generatedImage.findUniqueOrThrow({ where: { id: imageId! } });

  test("켜면 공급자에 보정한 묘사를 보내고 작업과 이미지에 남긴다", async () => {
    vi.mocked(llmService.enhancePrompt).mockResolvedValue(ENHANCED);
    vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
    const user = await createUser(100);

    const dto = await submit(user.id, true);
    expect(dto.enhancePrompt).toBe(true);
    const job = await waitUntilFinished(dto.id);

    expect(llmService.enhancePrompt).toHaveBeenCalledWith("노을 진 해변");
    expect(runCloudModel).toHaveBeenCalledWith({
      model: Model.DALL_E_3,
      prompt: ENHANCED,
      ratio: ImageRatio.RATIO_1_1,
    });
    expect(job).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      enhancePrompt: true,
      enhancedPrompt: ENHANCED,
    });
    expect(await imageOf(job.imageId)).toMatchObject({
      prompt: "노을 진 해변",
      enhancedPrompt: ENHANCED,
    });
    expect(await creditsOf(user.id)).toBe(100 - COST);
  });

  test("값을 보내지 않으면 보정하지 않는다", async () => {
    vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
    const user = await createUser(100);

    const job = await waitUntilFinished((await submit(user.id)).id);

    expect(job.enhancePrompt).toBe(false);
    expect(llmService.enhancePrompt).not.toHaveBeenCalled();
    expect((await imageOf(job.imageId)).enhancedPrompt).toBeNull();
  });

  test("보정이 실패해도 원문으로 생성하고 환불하지 않는다", async () => {
    vi.mocked(llmService.enhancePrompt).mockRejectedValue(
      new ApiError("Gemini API 응답 시간이 초과되었습니다.", 408),
    );
    vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
    const user = await createUser(100);

    const job = await waitUntilFinished((await submit(user.id, true)).id);

    expect(runCloudModel).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: "노을 진 해변" }),
    );
    expect(job).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      enhancedPrompt: null,
    });
    expect((await imageOf(job.imageId)).enhancedPrompt).toBeNull();
    expect(await creditsOf(user.id)).toBe(100 - COST);
  });
});
