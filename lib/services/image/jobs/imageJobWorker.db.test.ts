import { mkdirSync, existsSync, utimesSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import * as Sentry from "@sentry/nextjs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { PROMPT_ENHANCE_MAX_LENGTH } from "@/constants/prompt.constants";
import { ApiError } from "@/lib/errors/AppError";
import { ImageJobKind, ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import { llmService } from "@/lib/services/llmService";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  createJobRow,
  createUser,
  creditsOf,
  pngResult,
  resetImageJobState,
} from "@/test/db/factories";
import { DB_TEST_UPLOAD_PATH } from "@/test/db/uploadPath";
import { JOB_INPUTS_DIR_NAME } from "./jobInputs";
import {
  checkLocalModelHealth,
  markLocalModelUnavailable,
} from "./localHealth";
import { runLocalModel } from "./localRunners";
import {
  GenerationFailedError,
  LocalServerUnavailableError,
} from "./localServer";
import { imageJobWorker } from "./imageJobWorker";

// AI 서버 헬스체크와 실행을 바꾼다. 오류 클래스는 모킹하지 않은 ./localServer에서 가져와야
// 워커의 instanceof 분기(대기열로 되돌릴지, 실패·환불할지)가 맞는다.
vi.mock("./localHealth", () => ({
  checkLocalModelHealth: vi.fn(),
  getCachedLocalModelHealth: vi.fn(() => undefined),
  markLocalModelUnavailable: vi.fn(),
}));
vi.mock("./localRunners", () => ({ runLocalModel: vi.fn() }));
// 프롬프트 보정 LLM(Gemini·Ollama)을 부르지 않고 결과를 정해 준다.
vi.mock("@/lib/services/llmService", () => ({
  llmService: {
    isPromptEnhanceEnabled: vi.fn(),
    enhancePrompt: vi.fn(),
    enhanceEditInstruction: vi.fn(),
  },
}));
// 무엇을 보내는지만 본다. 나머지(범위·클라이언트)는 실제 SDK를 쓴다.
vi.mock("@sentry/nextjs", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@sentry/nextjs")>()),
  captureException: vi.fn(() => "evt"),
}));

// 워커의 한 바퀴(step)는 private이다. 타이머를 돌리지 않고 한 바퀴씩 시험하려고 소스를 바꾸지 않고 꺼내 쓴다.
// start()는 부르지 않는다(타이머와 재시작 복구가 돈다).
const step = (): Promise<number> => imageJobWorker["step"]();

const COST = 10;

/** 대기 작업 하나와, 접수 때 크레딧을 이미 낸 사용자(잔액 90)를 만든다. */
async function pendingJob(data: { attempts?: number } = {}) {
  const user = await createUser(100 - COST);
  const job = await createJobRow({
    userId: user.id,
    creditCost: COST,
    ...data,
  });
  return { user, job };
}

const jobOf = (id: number) =>
  prisma.imageJob.findUniqueOrThrow({ where: { id } });

beforeEach(async () => {
  await resetImageJobState();
  vi.mocked(checkLocalModelHealth).mockReset().mockResolvedValue(true);
  vi.mocked(runLocalModel).mockReset();
  vi.mocked(markLocalModelUnavailable).mockReset();
  // 관리자 프롬프트 보정 스위치는 기본(켜짐)으로 둔다.
  vi.mocked(llmService.isPromptEnhanceEnabled)
    .mockReset()
    .mockResolvedValue(true);
  vi.mocked(llmService.enhancePrompt).mockReset();
  vi.mocked(llmService.enhanceEditInstruction).mockReset();
  vi.mocked(Sentry.captureException).mockClear();
});

// 번역 실패처럼 실행기가 삼키고 원문으로 이어 가는 오류. 워커만 작업의 사용자를 알기 때문에 워커가 붙여 보낸다.
describe("실행기가 알린 오류", () => {
  const reportingRunner = (error: unknown) =>
    vi.mocked(runLocalModel).mockImplementation(async (_input, ctx) => {
      ctx.reportError(error);
      return pngResult();
    });

  test("작업의 사용자·모델을 붙여 Sentry로 보내고 생성은 끝까지 한다", async () => {
    const error = new ApiError(
      "AI 서비스 상태 확인 중 오류가 발생했습니다.",
      500,
    );
    reportingRunner(error);
    const { user, job } = await pendingJob();

    await step();

    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(
      error,
      expect.objectContaining({
        user: { id: String(user.id) },
        tags: { area: "image-job", model: Model.Z_IMAGE },
      }),
    );
    expect((await jobOf(job.id)).status).toBe(ImageJobStatus.SUCCEEDED);
  });

  test("시간 초과 같은 4xx는 보내지 않는다", async () => {
    reportingRunner(
      new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408),
    );
    await pendingJob();

    await step();

    expect(Sentry.captureException).not.toHaveBeenCalled();
  });
});

describe("한 바퀴", () => {
  test("대기 작업이 없으면 1분 쉰다", async () => {
    expect(await step()).toBe(60_000);
  });

  test("서버가 켜져 있으면 가장 오래된 작업을 실행해 완료한다", async () => {
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { user, job } = await pendingJob();

    expect(await step()).toBe(0);

    expect((await jobOf(job.id)).status).toBe(ImageJobStatus.SUCCEEDED);
    expect(await creditsOf(user.id)).toBe(100 - COST);
    expect(runLocalModel).toHaveBeenCalledWith(
      {
        kind: ImageJobKind.GENERATE,
        model: Model.Z_IMAGE,
        prompt: job.prompt,
        ratio: ImageRatio.RATIO_1_1,
        inputs: null,
      },
      expect.objectContaining({ externalId: null }),
    );
  });

  test("서버가 꺼져 있으면 실행하지 않고, 끝났을 때 알리도록 표시한다", async () => {
    vi.mocked(checkLocalModelHealth).mockResolvedValue(false);
    const { job } = await pendingJob();

    expect(await step()).toBeGreaterThan(0);

    expect(runLocalModel).not.toHaveBeenCalled();
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.PENDING,
      notifyOnFinish: true,
    });
  });

  test("실행 중에 받은 prompt_id와 진행 메시지를 기록한다", async () => {
    const { job } = await pendingJob();
    // 실행 중 상태는 여기 담아 두고 step()이 끝난 뒤 단정한다. 실행 함수 안에서 던진 단정 오류는
    // 워커가 "예상하지 못한 오류"로 삼켜 테스트가 실패하지 않는다.
    let progressWhileRunning: string | null = null;
    vi.mocked(runLocalModel).mockImplementation(async (_input, ctx) => {
      await ctx.onSubmitted("comfy-prompt-1");
      await ctx.onProgress("이미지를 그리는 중입니다...");
      progressWhileRunning = (await jobOf(job.id)).progress;
      return pngResult();
    });

    await step();

    expect(progressWhileRunning).toBe("이미지를 그리는 중입니다...");
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      externalId: "comfy-prompt-1",
    });
  });
});

describe("실패 분류", () => {
  test("서버 연결이 끊기면 환불하지 않고 대기열로 되돌린다", async () => {
    vi.mocked(runLocalModel).mockRejectedValue(
      new LocalServerUnavailableError(),
    );
    const { user, job } = await pendingJob();

    await step();

    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.PENDING,
      attempts: 1,
      progress: "AI 서버 연결이 끊겨 다시 대기 중입니다.",
    });
    expect(markLocalModelUnavailable).toHaveBeenCalledWith(Model.Z_IMAGE);
    expect(await creditsOf(user.id)).toBe(100 - COST);
  });

  test("연결 끊김이 최대 시도(3회)에 닿으면 실패하고 환불한다", async () => {
    vi.mocked(runLocalModel).mockRejectedValue(
      new LocalServerUnavailableError(),
    );
    const { user, job } = await pendingJob({ attempts: 2 });

    await step();

    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.FAILED,
      attempts: 3,
      error: "AI 서버 연결이 계속 끊겨 생성하지 못했습니다.",
    });
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("서버가 생성을 거절하면 그 메시지로 실패하고 환불한다", async () => {
    vi.mocked(runLocalModel).mockRejectedValue(
      new GenerationFailedError("프롬프트를 처리하지 못했습니다."),
    );
    const { user, job } = await pendingJob();

    await step();

    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.FAILED,
      error: "프롬프트를 처리하지 못했습니다.",
    });
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("예상하지 못한 오류는 내부 메시지를 숨기고 실패·환불한다", async () => {
    vi.mocked(runLocalModel).mockRejectedValue(new TypeError("x is undefined"));
    const { user, job } = await pendingJob();

    await step();

    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.FAILED,
      error: "이미지 생성 중 오류가 발생했습니다.",
    });
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("관리자가 모델을 끄면 실행하지 않고 환불한다", async () => {
    await creditSettingsService.updateCreditSettings({ zImageEnabled: false });
    const { user, job } = await pendingJob();

    await step();

    expect(runLocalModel).not.toHaveBeenCalled();
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.FAILED,
      error: "관리자가 모델을 중지해 예약을 취소했습니다.",
    });
    expect(await creditsOf(user.id)).toBe(100);
  });
});

describe("편집 입력 폴더 정리", () => {
  test("진행 중 작업이 쓰지 않는 한 시간 넘은 폴더만 지운다", async () => {
    const root = join(DB_TEST_UPLOAD_PATH, JOB_INPUTS_DIR_NAME);
    const makeDir = (ageMs: number) => {
      const dir = randomUUID();
      mkdirSync(join(root, dir), { recursive: true });
      const time = new Date(Date.now() - ageMs);
      utimesSync(join(root, dir), time, time);
      return dir;
    };
    const orphan = makeDir(2 * 60 * 60_000);
    const young = makeDir(0);
    const active = makeDir(2 * 60 * 60_000);
    const user = await createUser(0);
    await createJobRow({
      userId: user.id,
      kind: ImageJobKind.EDIT,
      model: Model.QWEN_IMAGE_21,
      inputs: {
        dir: active,
        source: { file: "source.png", mimeType: "image/png" },
        references: [],
      },
    });
    // 서버가 꺼져 있어 이번 바퀴에서 편집 작업을 가져가지 않게 한다.
    vi.mocked(checkLocalModelHealth).mockResolvedValue(false);
    // 정리는 한 시간에 한 번이다. 앞선 테스트가 이미 돌렸어도 이번 바퀴에서 돌게 한다.
    imageJobWorker["lastSweepAt"] = 0;

    await step();

    expect(existsSync(join(root, orphan))).toBe(false);
    expect(existsSync(join(root, young))).toBe(true);
    expect(existsSync(join(root, active))).toBe(true);
  });
});

// 사용자가 켠 프롬프트 보정. 보정한 묘사로 생성하고 상세 페이지 본문용으로 남긴다.
// 부가 기능이라 보정이 안 돼도 원문으로 생성하고, 작업을 실패시키거나 환불하지 않는다.
describe("프롬프트 보정", () => {
  const ENHANCED = "노을 진 바닷가 모래사장에 앉은 주황색 고양이, 따뜻한 역광";

  /** 보정을 켠 대기 작업. 원문은 createJobRow 기본값("테스트 프롬프트")이다. */
  async function enhanceJob(
    data: Omit<Parameters<typeof createJobRow>[0], "userId"> = {},
  ) {
    const user = await createUser(100 - COST);
    const job = await createJobRow({
      userId: user.id,
      creditCost: COST,
      enhancePrompt: true,
      ...data,
    });
    return { user, job };
  }

  const imageOf = async (jobId: number) => {
    const { imageId } = await jobOf(jobId);
    return prisma.generatedImage.findUniqueOrThrow({
      where: { id: imageId! },
    });
  };

  const promptSentToRunner = (call = 0) =>
    vi.mocked(runLocalModel).mock.calls[call][0].prompt;

  test("켜면 보정한 묘사로 생성하고 작업과 이미지에 남긴다", async () => {
    vi.mocked(llmService.enhancePrompt).mockResolvedValue(ENHANCED);
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { user, job } = await enhanceJob();

    await step();

    expect(llmService.enhancePrompt).toHaveBeenCalledWith("테스트 프롬프트");
    expect(promptSentToRunner()).toBe(ENHANCED);
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      enhancedPrompt: ENHANCED,
    });
    // 원래 프롬프트는 제목으로 그대로 두고, 보정한 묘사는 따로 남긴다.
    expect(await imageOf(job.id)).toMatchObject({
      prompt: "테스트 프롬프트",
      enhancedPrompt: ENHANCED,
    });
    expect(await creditsOf(user.id)).toBe(100 - COST);
  });

  test("끄면 LLM을 부르지 않는다", async () => {
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { job } = await pendingJob();

    await step();

    expect(llmService.enhancePrompt).not.toHaveBeenCalled();
    expect(promptSentToRunner()).toBe("테스트 프롬프트");
    expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
  });

  test("보정이 실패하면 원문으로 생성하고 환불하지 않으며, 작업의 사용자를 붙여 알린다", async () => {
    const error = new ApiError(
      "AI 서비스 상태 확인 중 오류가 발생했습니다.",
      500,
    );
    vi.mocked(llmService.enhancePrompt).mockRejectedValue(error);
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { user, job } = await enhanceJob();

    await step();

    expect(promptSentToRunner()).toBe("테스트 프롬프트");
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.SUCCEEDED,
      enhancedPrompt: null,
    });
    expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
    expect(await creditsOf(user.id)).toBe(100 - COST);
    expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(
      error,
      expect.objectContaining({ user: { id: String(user.id) } }),
    );
  });

  test.each([
    ["쓸 수 없는 응답(null)", null],
    ["공백만 다른 같은 묘사", "  테스트   프롬프트 "],
  ])(
    "%s이면 원문으로 생성하고 보정 결과로 남기지 않는다",
    async (_, response) => {
      vi.mocked(llmService.enhancePrompt).mockResolvedValue(response);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await enhanceJob();

      await step();

      expect(promptSentToRunner()).toBe("테스트 프롬프트");
      expect((await jobOf(job.id)).enhancedPrompt).toBeNull();
      expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
    },
  );

  test("서버가 꺼져 대기열로 돌아간 작업은 다음 실행에서 다시 보정하지 않고 앞의 묘사를 쓴다", async () => {
    vi.mocked(llmService.enhancePrompt).mockResolvedValue(ENHANCED);
    vi.mocked(runLocalModel)
      .mockRejectedValueOnce(
        new LocalServerUnavailableError("connect ECONNREFUSED"),
      )
      .mockResolvedValueOnce(await pngResult());
    const { job } = await enhanceJob();

    await step();
    expect(await jobOf(job.id)).toMatchObject({
      status: ImageJobStatus.PENDING,
      enhancedPrompt: ENHANCED,
    });

    await step();

    expect(llmService.enhancePrompt).toHaveBeenCalledTimes(1);
    expect(promptSentToRunner(1)).toBe(ENHANCED);
    expect((await imageOf(job.id)).enhancedPrompt).toBe(ENHANCED);
  });

  describe("관리자 스위치", () => {
    test("관리자가 끄면 사용자가 켜 두었어도 LLM을 부르지 않고 원문으로 생성한다", async () => {
      vi.mocked(llmService.isPromptEnhanceEnabled).mockResolvedValue(false);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { user, job } = await enhanceJob();

      await step();

      expect(llmService.enhancePrompt).not.toHaveBeenCalled();
      expect(promptSentToRunner()).toBe("테스트 프롬프트");
      expect(await jobOf(job.id)).toMatchObject({
        status: ImageJobStatus.SUCCEEDED,
        enhancedPrompt: null,
      });
      expect(await creditsOf(user.id)).toBe(100 - COST);
    });

    test("앞서 보정해 둔 결과는 관리자가 꺼도 그대로 쓴다", async () => {
      // 이미 LLM을 부른 결과라 다시 비용이 들지 않고, 제출한 이미지와 설명이 어긋나지 않는다.
      vi.mocked(llmService.isPromptEnhanceEnabled).mockResolvedValue(false);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await enhanceJob({ enhancedPrompt: ENHANCED });

      await step();

      expect(llmService.enhancePrompt).not.toHaveBeenCalled();
      expect(promptSentToRunner()).toBe(ENHANCED);
      expect((await imageOf(job.id)).enhancedPrompt).toBe(ENHANCED);
    });

    test("설정을 읽지 못하면 원문으로 생성하고 알린다", async () => {
      const error = new Error("settings read failed");
      vi.mocked(llmService.isPromptEnhanceEnabled).mockRejectedValue(error);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { user, job } = await enhanceJob();

      await step();

      expect(llmService.enhancePrompt).not.toHaveBeenCalled();
      expect(promptSentToRunner()).toBe("테스트 프롬프트");
      expect((await jobOf(job.id)).status).toBe(ImageJobStatus.SUCCEEDED);
      expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(
        error,
        expect.objectContaining({ user: { id: String(user.id) } }),
      );
    });
  });

  test("AI 서버에 이미 제출한 작업은 새로 보정하지 않는다", async () => {
    // 재시작 전에 원문으로 제출해 둔 작업이다. 지금 보정하면 저장할 묘사가 실제 이미지와 어긋난다.
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { job } = await enhanceJob({ externalId: "comfy-prompt-1" });

    await step();

    expect(llmService.enhancePrompt).not.toHaveBeenCalled();
    expect(promptSentToRunner()).toBe("테스트 프롬프트");
    expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
  });

  test("보정할 수 있는 길이를 넘는 프롬프트는 LLM을 부르지 않고 원문으로 생성한다", async () => {
    const longPrompt = "가".repeat(PROMPT_ENHANCE_MAX_LENGTH + 1);
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { job } = await enhanceJob({ prompt: longPrompt });

    await step();

    expect(llmService.enhancePrompt).not.toHaveBeenCalled();
    expect(promptSentToRunner()).toBe(longPrompt);
    expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
  });

  test("생성 프롬프트의 <imageN> 글자는 편집용 자리 표시로 보지 않는다", async () => {
    // 생성에는 참고 이미지가 없으므로 보정 결과에서 이 글자가 빠져도 버리지 않는다.
    const prompt = "<image1> 태그가 적힌 웹페이지 목업";
    const enhanced =
      "A clean web page mockup with an image tag label, flat design, soft light";
    vi.mocked(llmService.enhancePrompt).mockResolvedValue(enhanced);
    vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
    const { job } = await enhanceJob({ prompt });

    await step();

    expect(promptSentToRunner()).toBe(enhanced);
    expect((await imageOf(job.id)).enhancedPrompt).toBe(enhanced);
  });

  describe("편집", () => {
    const ORIGINAL = "<image1>의 하늘을 노을로 바꿔줘";
    const ENHANCED_EDIT =
      "<image1>의 하늘을 주황빛과 보랏빛이 섞인 노을로 바꾸고 하늘빛에 맞게 장면 조명을 따뜻하게 맞춰줘";
    // parseEditInputs가 받는 모양. 실행기는 모킹했으므로 파일은 없어도 된다.
    const editInputs = (masked: boolean, referenceCount = 0) => ({
      dir: randomUUID(),
      source: { file: "source.png", mimeType: "image/png" },
      references: Array.from({ length: referenceCount }, (_, index) => ({
        file: `reference-${index}.png`,
        mimeType: "image/png",
      })),
      ...(masked ? { mask: { file: "mask.png", mimeType: "image/png" } } : {}),
    });
    const editJob = (masked: boolean, prompt = ORIGINAL, referenceCount = 0) =>
      enhanceJob({
        kind: ImageJobKind.EDIT,
        model: Model.QWEN_IMAGE_21,
        prompt,
        inputs: editInputs(masked, referenceCount),
      });

    test.each([
      ["전체 편집", false],
      ["칠한 영역만 고치는 편집", true],
    ])("%s은 편집 지시문으로 보정해 편집하고 남긴다", async (_, masked) => {
      vi.mocked(llmService.enhanceEditInstruction).mockResolvedValue(
        ENHANCED_EDIT,
      );
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await editJob(masked);

      await step();

      expect(llmService.enhanceEditInstruction).toHaveBeenCalledWith(
        ORIGINAL,
        masked,
      );
      expect(llmService.enhancePrompt).not.toHaveBeenCalled();
      expect(promptSentToRunner()).toBe(ENHANCED_EDIT);
      expect(await imageOf(job.id)).toMatchObject({
        prompt: ORIGINAL,
        enhancedPrompt: ENHANCED_EDIT,
      });
    });

    // 말로 쓴 이미지 번호("2번 이미지")를 표시로 바꾸는 일은 뒤의 영어 변환이 한다. 보정은 말로 옮긴다.
    test("말로 쓴 이미지 번호를 말로 옮긴 보정 결과는 그대로 쓴다", async () => {
      const original = "인물에게 2번 이미지의 옷을 입혀줘";
      const enhanced =
        "Dress the person in the outfit from image 2, matching the fit and lighting.";
      vi.mocked(llmService.enhanceEditInstruction).mockResolvedValue(enhanced);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await editJob(false, original, 1);

      await step();

      expect(promptSentToRunner()).toBe(enhanced);
      expect((await imageOf(job.id)).enhancedPrompt).toBe(enhanced);
    });

    test("보정이 자리 표시를 새로 넣으면 있는 이미지를 가리켜도 버린다", async () => {
      // 보정 LLM은 "두 번째 참고 이미지"를 <image2>로 바꾸는 식으로 번호를 자주 잘못 짐작했다.
      const original = "인물에게 두 번째 참고 이미지의 옷을 입혀줘";
      vi.mocked(llmService.enhanceEditInstruction).mockResolvedValue(
        "Dress the person in the outfit from <image2>.",
      );
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await editJob(false, original, 2);

      await step();

      expect(promptSentToRunner()).toBe(original);
      expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
    });

    test.each([
      [
        "원본 자리 표시가 빠진 결과",
        "하늘을 노을로 바꾸고 조명을 따뜻하게 맞춰줘",
      ],
      [
        "참고 이미지가 없는데 <image2>를 가리키는 결과",
        "<image1>의 하늘을 <image2>처럼 노을로 바꿔줘",
      ],
    ])("%s는 버리고 원문으로 편집한다", async (_, response) => {
      vi.mocked(llmService.enhanceEditInstruction).mockResolvedValue(response);
      vi.mocked(runLocalModel).mockResolvedValue(await pngResult());
      const { job } = await editJob(false);

      await step();

      expect(promptSentToRunner()).toBe(ORIGINAL);
      expect((await jobOf(job.id)).enhancedPrompt).toBeNull();
      expect((await imageOf(job.id)).enhancedPrompt).toBeNull();
    });
  });
});
