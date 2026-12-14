import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ImageJobKind, ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { llmService } from "@/lib/services/llmService";
import { cloudLimitService } from "@/lib/services/admin/cloudLimitService";
import { DEFAULT_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  createUser,
  creditsOf,
  pngResult,
  resetImageJobState,
} from "@/test/db/factories";
import { DB_TEST_UPLOAD_PATH } from "@/test/db/uploadPath";
import { cloudJobRunner } from "./cloudJobRunner";
import { runCloudEdit, runCloudModel } from "./cloudRunners";
import {
  StaleImageJobError,
  imageJobService,
  type ImageRunResult,
} from "./imageJobService";
import { JOB_INPUTS_DIR_NAME } from "./jobInputs";
import { GenerationFailedError } from "./localServer";

// 실제 OpenAI·Google을 부르지 않고 결과를 정해 준다. 오류 클래스는 모킹하지 않은
// ./localServer에서 가져와야 cloudJobRunner의 instanceof 분기가 맞는다.
vi.mock("./cloudRunners", () => ({
  runCloudModel: vi.fn(),
  runCloudEdit: vi.fn(),
}));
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
  vi.mocked(runCloudEdit).mockReset();
  // 관리자 프롬프트 보정 스위치는 기본(켜짐)으로 둔다.
  vi.mocked(llmService.isPromptEnhanceEnabled)
    .mockReset()
    .mockResolvedValue(true);
  vi.mocked(llmService.enhancePrompt).mockReset();
  vi.mocked(llmService.enhanceEditInstruction).mockReset();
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

describe("Nano Banana 편집", () => {
  // 편집 단가는 따로 두지 않고 Nano Banana 생성 단가를 그대로 쓴다.
  const EDIT_COST = DEFAULT_CREDIT_SETTINGS.nanoBanana;
  const PROMPT = "<image1>에 <image2>의 모자를 씌워줘";
  const uploads = {
    source: { data: Buffer.from("source"), mimeType: "image/png" as const },
    references: [
      { data: Buffer.from("reference"), mimeType: "image/jpeg" as const },
    ],
  };

  const submitEdit = (userId: number, enhancePrompt?: boolean) =>
    cloudJobRunner.submitEdit({
      userId,
      model: Model.NANO_BANANA,
      prompt: PROMPT,
      uploads,
      enhancePrompt,
    });

  const inputDirs = () => {
    const root = join(DB_TEST_UPLOAD_PATH, JOB_INPUTS_DIR_NAME);
    return existsSync(root) ? readdirSync(root) : [];
  };
  const inputDirOf = async (id: number) =>
    (
      (await prisma.imageJob.findUniqueOrThrow({ where: { id } })).inputs as {
        dir: string;
      }
    ).dir;
  // 입력 파일은 상태를 기록한 뒤에 지우므로 따로 기다린다.
  const waitUntilRemoved = (dir: string) =>
    vi.waitFor(() => expect(inputDirs()).not.toContain(dir), {
      timeout: 10_000,
      interval: 50,
    });

  test("접수하면 생성 단가만큼 차감한 실행 중 편집 작업을 만든다", async () => {
    let release!: (result: ImageRunResult) => void;
    vi.mocked(runCloudEdit).mockImplementation(
      () => new Promise((resolve) => (release = resolve)),
    );
    const user = await createUser(100);

    const dto = await submitEdit(user.id);

    expect(dto).toMatchObject({
      kind: ImageJobKind.EDIT,
      model: Model.NANO_BANANA,
      status: ImageJobStatus.RUNNING,
      creditCost: EDIT_COST,
      position: null,
    });
    const job = await prisma.imageJob.findUniqueOrThrow({
      where: { id: dto.id },
    });
    expect(job).toMatchObject({ attempts: 1, ratio: ImageRatio.RATIO_1_1 });
    expect(inputDirs()).toContain(await inputDirOf(dto.id));
    expect(await creditsOf(user.id)).toBe(100 - EDIT_COST);

    // 워커는 클라우드 작업을 가져가지 않는다.
    expect(await imageJobService.pendingModels()).toEqual([]);

    await vi.waitFor(() => expect(runCloudEdit).toHaveBeenCalled());
    release(await pngResult());
    await waitUntilFinished(dto.id);
  });

  test("성공하면 결과 비율·크기와 편집 모델명으로 저장하고 입력 파일을 지운다", async () => {
    vi.mocked(runCloudEdit).mockResolvedValue(
      await pngResult({
        size: "768x1376",
        ratio: ImageRatio.RATIO_9_16,
        model: "nano-banana-edit",
      }),
    );
    const user = await createUser(100);

    const dto = await submitEdit(user.id);
    const dir = await inputDirOf(dto.id);
    const job = await waitUntilFinished(dto.id);

    expect(job.status).toBe(ImageJobStatus.SUCCEEDED);
    expect(runCloudEdit).toHaveBeenCalledWith({
      model: Model.NANO_BANANA,
      prompt: PROMPT,
      inputs: job.inputs,
    });
    expect(runCloudModel).not.toHaveBeenCalled();
    const image = await prisma.generatedImage.findUniqueOrThrow({
      where: { id: job.imageId! },
    });
    expect(image).toMatchObject({
      prompt: PROMPT,
      size: "768x1376",
      ratio: ImageRatio.RATIO_9_16,
      model: "nano-banana-edit",
    });
    expect(await creditsOf(user.id)).toBe(100 - EDIT_COST);
    await waitUntilRemoved(dir);
  });

  test("공급자가 실패하면 실패로 끝내 환불하고 입력 파일을 지운다", async () => {
    vi.mocked(runCloudEdit).mockRejectedValue(
      new GenerationFailedError("이미지 생성이 차단되었습니다."),
    );
    const user = await createUser(100);

    const dto = await submitEdit(user.id);
    const dir = await inputDirOf(dto.id);
    const job = await waitUntilFinished(dto.id);

    expect(job).toMatchObject({
      status: ImageJobStatus.FAILED,
      error: "이미지 생성이 차단되었습니다.",
      imageId: null,
    });
    expect(await creditsOf(user.id)).toBe(100);
    await waitUntilRemoved(dir);
  });

  test("크레딧이 모자라면 접수하지 않고 저장한 입력 파일을 지운다", async () => {
    const user = await createUser(EDIT_COST - 1);
    const before = inputDirs();

    await expect(submitEdit(user.id)).rejects.toMatchObject({
      code: "INSUFFICIENT_CREDITS",
    });

    expect(inputDirs()).toEqual(before);
    expect(runCloudEdit).not.toHaveBeenCalled();
    expect(await prisma.imageJob.count({ where: { userId: user.id } })).toBe(0);
  });

  describe("클라우드 하루 한도", () => {
    test("편집도 한도에 세어 그 뒤의 생성을 막는다", async () => {
      vi.mocked(runCloudEdit).mockResolvedValue(await pngResult());
      await cloudLimitService.updateDailyLimit(1);
      const user = await createUser(100);

      await waitUntilFinished((await submitEdit(user.id)).id);

      await expect(submit(user.id)).rejects.toMatchObject({
        code: "CLOUD_DAILY_LIMIT_EXCEEDED",
      });
    });

    test("한도에 걸린 편집은 접수하지 않고 차감·입력 파일도 남기지 않는다", async () => {
      vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
      await cloudLimitService.updateDailyLimit(1);
      const user = await createUser(100);
      await waitUntilFinished((await submit(user.id)).id);
      const credits = await creditsOf(user.id);
      const before = inputDirs();

      await expect(submitEdit(user.id)).rejects.toMatchObject({
        code: "CLOUD_DAILY_LIMIT_EXCEEDED",
      });

      expect(await creditsOf(user.id)).toBe(credits);
      expect(inputDirs()).toEqual(before);
    });

    test("실패해 환불한 편집은 한도에 세지 않는다", async () => {
      vi.mocked(runCloudEdit).mockRejectedValue(
        new GenerationFailedError("공급자 오류"),
      );
      await cloudLimitService.updateDailyLimit(1);
      const user = await createUser(100);

      await waitUntilFinished((await submitEdit(user.id)).id);

      vi.mocked(runCloudModel).mockResolvedValue(await pngResult());
      await expect(submit(user.id)).resolves.toBeDefined();
    });
  });

  test("보정을 켜면 편집 지시문을 보정해 공급자에 보내고 남긴다", async () => {
    const ENHANCED =
      "Put the hat from <image2> on the person in <image1>, matching the lighting.";
    vi.mocked(llmService.enhanceEditInstruction).mockResolvedValue(ENHANCED);
    vi.mocked(runCloudEdit).mockResolvedValue(await pngResult());
    const user = await createUser(100);

    const job = await waitUntilFinished((await submitEdit(user.id, true)).id);

    // 마스크 없는 편집이라 false를 넘긴다.
    expect(llmService.enhanceEditInstruction).toHaveBeenCalledWith(
      PROMPT,
      false,
    );
    expect(runCloudEdit).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: ENHANCED }),
    );
    expect(job).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      enhancedPrompt: ENHANCED,
    });
  });
});
