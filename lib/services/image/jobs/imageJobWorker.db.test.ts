import { mkdirSync, existsSync, utimesSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import * as Sentry from "@sentry/nextjs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { ImageJobKind, ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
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
