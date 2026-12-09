import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  ImageJobKind,
  ImageJobStatus,
  NotificationType,
} from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { kstDayStart, toKstDateKey } from "@/lib/date/kst";
import { DEFAULT_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import { cloudLimitService } from "@/lib/services/admin/cloudLimitService";
import {
  createJobRow,
  createUser,
  creditsOf,
  pngResult,
  resetImageJobState,
} from "@/test/db/factories";
import { DB_TEST_UPLOAD_PATH } from "@/test/db/uploadPath";
import { checkLocalModelHealth } from "./localHealth";
import { StaleImageJobError, imageJobService } from "./imageJobService";
import { JOB_INPUTS_DIR_NAME } from "./jobInputs";

// 헬스체크가 실제 AI 서버(ComfyUI·A1111)에 닿지 않게 모듈을 통째로 바꾼다.
vi.mock("./localHealth", () => ({
  checkLocalModelHealth: vi.fn(),
  getCachedLocalModelHealth: vi.fn(() => undefined),
  markLocalModelUnavailable: vi.fn(),
}));

const LOCAL_COST = DEFAULT_CREDIT_SETTINGS.zImage;
const CLOUD_COST = DEFAULT_CREDIT_SETTINGS.dallE3;

const enqueueLocal = (userId: number) =>
  imageJobService.enqueue({
    userId,
    model: Model.Z_IMAGE,
    prompt: "바다 위 등대",
    ratio: ImageRatio.RATIO_1_1,
    categorySlugs: [],
  });

const startCloud = (userId: number) =>
  imageJobService.startCloudJob({
    userId,
    model: Model.DALL_E_3,
    prompt: "바다 위 등대",
    ratio: ImageRatio.RATIO_1_1,
    categorySlugs: [],
  });

const jobOf = (id: number) =>
  prisma.imageJob.findUniqueOrThrow({ where: { id } });

/** Promise.allSettled 결과에서 거절된 것의 ApiError 코드만 모은다. */
const rejectedCodes = (results: PromiseSettledResult<unknown>[]) =>
  results
    .filter((result) => result.status === "rejected")
    .map((result) => (result.reason as { code?: string }).code);

const inputDirs = () => {
  const root = join(DB_TEST_UPLOAD_PATH, JOB_INPUTS_DIR_NAME);
  return existsSync(root) ? readdirSync(root) : [];
};

beforeEach(async () => {
  await resetImageJobState();
  vi.mocked(checkLocalModelHealth).mockReset().mockResolvedValue(true);
});

describe("로컬 모델 접수", () => {
  test("크레딧을 먼저 차감하고 대기 작업을 만든다", async () => {
    const user = await createUser(100);

    const dto = await enqueueLocal(user.id);

    expect(dto).toMatchObject({
      status: ImageJobStatus.PENDING,
      creditCost: LOCAL_COST,
      position: 0,
    });
    expect(await creditsOf(user.id)).toBe(100 - LOCAL_COST);
    expect((await jobOf(dto.id)).notifyOnFinish).toBe(false);
  });

  test("프롬프트 보정 여부를 작업에 남기고, 값이 없으면 끈다", async () => {
    const user = await createUser(100);

    const enhanced = await imageJobService.enqueue({
      userId: user.id,
      model: Model.Z_IMAGE,
      prompt: "바다 위 등대",
      ratio: ImageRatio.RATIO_1_1,
      categorySlugs: [],
      enhancePrompt: true,
    });
    const plain = await enqueueLocal(user.id);

    expect(enhanced).toMatchObject({
      enhancePrompt: true,
      enhancedPrompt: null,
    });
    expect((await jobOf(enhanced.id)).enhancePrompt).toBe(true);
    expect((await jobOf(plain.id)).enhancePrompt).toBe(false);
  });

  test("AI 서버가 꺼져 있으면 끝났을 때 알리도록 표시한다", async () => {
    vi.mocked(checkLocalModelHealth).mockResolvedValue(false);
    const user = await createUser(100);

    const dto = await enqueueLocal(user.id);

    expect((await jobOf(dto.id)).notifyOnFinish).toBe(true);
  });

  test("대기 순번은 앞선 로컬 작업만 센다", async () => {
    const [a, b] = await Promise.all([createUser(100), createUser(100)]);
    // 클라우드 작업은 대기열에 서지 않으므로 순번에 넣지 않는다.
    await createJobRow({
      userId: a.id,
      model: Model.DALL_E_3,
      status: ImageJobStatus.RUNNING,
    });

    const first = await enqueueLocal(a.id);
    const second = await enqueueLocal(b.id);

    expect(first.position).toBe(0);
    expect(second.position).toBe(1);
  });

  test("크레딧이 모자라면 작업을 만들지 않는다", async () => {
    const user = await createUser(LOCAL_COST - 1);

    await expect(enqueueLocal(user.id)).rejects.toMatchObject({
      code: "INSUFFICIENT_CREDITS",
      statusCode: 400,
    });
    expect(await creditsOf(user.id)).toBe(LOCAL_COST - 1);
    expect(await prisma.imageJob.count()).toBe(0);
  });

  test("동시에 접수해도 잔액이 음수가 되지 않는다", async () => {
    const user = await createUser(LOCAL_COST);

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => enqueueLocal(user.id)),
    );

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    expect(rejectedCodes(results)).toEqual(
      Array(4).fill("INSUFFICIENT_CREDITS"),
    );
    expect(await creditsOf(user.id)).toBe(0);
    expect(await prisma.imageJob.count()).toBe(1);
  });

  test("한 사용자의 진행 중 작업은 5개까지다", async () => {
    const user = await createUser(1000);
    for (let i = 0; i < 5; i += 1) await enqueueLocal(user.id);

    await expect(enqueueLocal(user.id)).rejects.toMatchObject({
      code: "IMAGE_JOB_USER_LIMIT",
      statusCode: 429,
    });
    expect(await creditsOf(user.id)).toBe(1000 - 5 * LOCAL_COST);
  });

  test("전체 진행 중 작업이 100개면 받지 않는다", async () => {
    const [other, user] = await Promise.all([createUser(0), createUser(100)]);
    await prisma.imageJob.createMany({
      data: Array.from({ length: 100 }, () => ({
        userId: other.id,
        model: Model.Z_IMAGE,
        prompt: "가득 찬 대기열",
        ratio: ImageRatio.RATIO_1_1,
        creditCost: LOCAL_COST,
        expiresAt: new Date(Date.now() + 60 * 60_000),
      })),
    });

    await expect(enqueueLocal(user.id)).rejects.toMatchObject({
      code: "IMAGE_JOB_QUEUE_FULL",
    });
    expect(await creditsOf(user.id)).toBe(100);
  });
});

describe("편집 접수", () => {
  const uploads = {
    source: { data: Buffer.from("source"), mimeType: "image/png" as const },
    references: [
      { data: Buffer.from("reference"), mimeType: "image/jpeg" as const },
    ],
  };

  test("입력 이미지를 저장하고 1:1 대기 작업을 만든다", async () => {
    const user = await createUser(100);

    const dto = await imageJobService.enqueueEdit({
      userId: user.id,
      model: Model.QWEN_IMAGE_21,
      prompt: "<image1>의 하늘을 노을로 바꿔줘",
      uploads,
    });

    const job = await jobOf(dto.id);
    expect(job.kind).toBe(ImageJobKind.EDIT);
    // 편집 결과 비율은 완료할 때 결과 이미지로 정한다.
    expect(job.ratio).toBe(ImageRatio.RATIO_1_1);
    expect(job.model).toBe(Model.QWEN_IMAGE_21);
    expect(inputDirs()).toContain((job.inputs as { dir: string }).dir);
    // 값을 보내지 않으면 보정하지 않는다.
    expect(job.enhancePrompt).toBe(false);
  });

  test("프롬프트 보정을 켜면 작업에 남긴다", async () => {
    const user = await createUser(100);

    const dto = await imageJobService.enqueueEdit({
      userId: user.id,
      model: Model.QWEN_IMAGE_21,
      prompt: "<image1>의 하늘을 노을로 바꿔줘",
      uploads,
      enhancePrompt: true,
    });

    expect(dto.enhancePrompt).toBe(true);
    expect((await jobOf(dto.id)).enhancePrompt).toBe(true);
  });

  test("접수하지 못하면 저장한 입력 이미지를 지운다", async () => {
    const user = await createUser(0);
    const before = inputDirs();

    await expect(
      imageJobService.enqueueEdit({
        userId: user.id,
        model: Model.QWEN_IMAGE_21,
        prompt: "지워질 편집",
        uploads,
      }),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_CREDITS" });
    expect(inputDirs()).toEqual(before);
  });

  test("취소하면 입력 이미지도 지운다", async () => {
    const user = await createUser(100);
    const dto = await imageJobService.enqueueEdit({
      userId: user.id,
      model: Model.QWEN_IMAGE_21,
      prompt: "취소할 편집",
      uploads,
    });
    const { dir } = (await jobOf(dto.id)).inputs as { dir: string };

    await imageJobService.cancel(user.id, dto.id);

    expect(inputDirs()).not.toContain(dir);
  });
});

describe("취소", () => {
  test("대기 중인 작업을 취소하면 환불한다", async () => {
    const user = await createUser(100);
    const dto = await enqueueLocal(user.id);

    const canceled = await imageJobService.cancel(user.id, dto.id);

    expect(canceled.status).toBe(ImageJobStatus.CANCELED);
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("동시에 두 번 취소해도 한 번만 환불한다", async () => {
    const user = await createUser(100);
    const dto = await enqueueLocal(user.id);

    const results = await Promise.allSettled([
      imageJobService.cancel(user.id, dto.id),
      imageJobService.cancel(user.id, dto.id),
    ]);

    expect(rejectedCodes(results)).toEqual(["IMAGE_JOB_NOT_CANCELABLE"]);
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("실행 중인 작업은 취소할 수 없다", async () => {
    const user = await createUser(100);
    const dto = await enqueueLocal(user.id);
    await imageJobService.claimNext([Model.Z_IMAGE]);

    await expect(imageJobService.cancel(user.id, dto.id)).rejects.toMatchObject(
      { code: "IMAGE_JOB_NOT_CANCELABLE", statusCode: 409 },
    );
    expect(await creditsOf(user.id)).toBe(100 - LOCAL_COST);
  });

  test("다른 사용자의 작업은 찾을 수 없다", async () => {
    const [owner, other] = await Promise.all([
      createUser(100),
      createUser(100),
    ]);
    const dto = await enqueueLocal(owner.id);

    await expect(
      imageJobService.cancel(other.id, dto.id),
    ).rejects.toMatchObject({ code: "IMAGE_JOB_NOT_FOUND", statusCode: 404 });
    expect((await jobOf(dto.id)).status).toBe(ImageJobStatus.PENDING);
  });
});

describe("가져가기와 펜싱 토큰", () => {
  test("켜진 모델의 가장 오래된 작업부터 가져간다", async () => {
    const user = await createUser(0);
    await createJobRow({ userId: user.id, model: Model.STABLE_DIFFUSION_XL });
    // 기한이 지난 작업은 가져가지 않는다(만료 처리 대상이다).
    await createJobRow({
      userId: user.id,
      expiresAt: new Date(Date.now() - 1000),
    });
    const oldest = await createJobRow({ userId: user.id });
    await createJobRow({ userId: user.id });

    const claimed = await imageJobService.claimNext([Model.Z_IMAGE]);

    expect(claimed?.id).toBe(oldest.id);
    expect(claimed?.attempts).toBe(1);
    expect((await jobOf(oldest.id)).status).toBe(ImageJobStatus.RUNNING);
  });

  test("두 워커가 동시에 가져가도 한 쪽만 가져간다", async () => {
    const user = await createUser(0);
    await createJobRow({ userId: user.id });

    const claims = await Promise.all([
      imageJobService.claimNext([Model.Z_IMAGE]),
      imageJobService.claimNext([Model.Z_IMAGE]),
    ]);

    expect(claims.filter(Boolean)).toHaveLength(1);
  });

  test("되돌린 뒤 다시 가져가면 이전 시도의 실패는 기록되지 않는다", async () => {
    const user = await createUser(100);
    const dto = await enqueueLocal(user.id);
    const first = (await imageJobService.claimNext([Model.Z_IMAGE]))!;
    await imageJobService.requeue(first, "다시 대기 중입니다.");
    const second = (await imageJobService.claimNext([Model.Z_IMAGE]))!;
    expect(second.attempts).toBe(2);

    await imageJobService.failRunning(first, "이전 시도의 실패");
    expect((await jobOf(dto.id)).status).toBe(ImageJobStatus.RUNNING);
    expect(await creditsOf(user.id)).toBe(100 - LOCAL_COST);

    await imageJobService.failRunning(second, "생성 실패");
    await imageJobService.failRunning(second, "생성 실패");
    const job = await jobOf(dto.id);
    expect(job.status).toBe(ImageJobStatus.FAILED);
    expect(job.error).toBe("생성 실패");
    expect(await creditsOf(user.id)).toBe(100);
  });

  test("이전 시도는 완료를 기록하지 못하고 이미지도 남기지 않는다", async () => {
    const user = await createUser(100);
    await enqueueLocal(user.id);
    const first = (await imageJobService.claimNext([Model.Z_IMAGE]))!;
    await imageJobService.requeue(first, "다시 대기 중입니다.");
    const second = (await imageJobService.claimNext([Model.Z_IMAGE]))!;

    await expect(
      imageJobService.complete(first, await pngResult()),
    ).rejects.toBeInstanceOf(StaleImageJobError);
    expect(
      await prisma.generatedImage.count({ where: { userId: user.id } }),
    ).toBe(0);

    const image = await imageJobService.complete(second, await pngResult());
    const job = await jobOf(second.id);
    expect(job.status).toBe(ImageJobStatus.SUCCEEDED);
    expect(job.imageId).toBe(image.id);
    // 성공하면 선차감한 크레딧은 그대로 쓴 것이다.
    expect(await creditsOf(user.id)).toBe(100 - LOCAL_COST);
  });
});

describe("완료", () => {
  test("결과 이미지와 썸네일을 저장하고, 결과의 비율·모델명을 따른다", async () => {
    const user = await createUser(100);
    await createJobRow({
      userId: user.id,
      model: Model.QWEN_IMAGE_21,
      kind: ImageJobKind.EDIT,
    });
    const job = (await imageJobService.claimNext([Model.QWEN_IMAGE_21]))!;

    const image = await imageJobService.complete(
      job,
      await pngResult({
        size: "768x1376",
        ratio: ImageRatio.RATIO_9_16,
        model: "Qwen-Image-2.1-Edit",
      }),
    );

    expect(image).toMatchObject({
      size: "768x1376",
      ratio: ImageRatio.RATIO_9_16,
      model: "Qwen-Image-2.1-Edit",
    });
    const file = join(
      DB_TEST_UPLOAD_PATH,
      image.imageUrl.replace("/api/uploads/", ""),
    );
    expect(existsSync(file)).toBe(true);
    expect(existsSync(`${file}.thumb.webp`)).toBe(true);
  });

  test("남아 있는 카테고리만 연결한다", async () => {
    const user = await createUser(100);
    const category = await prisma.category.create({
      data: { name: `테스트 풍경 ${user.id}`, slug: `landscape-${user.id}` },
    });
    await createJobRow({
      userId: user.id,
      categorySlugs: [category.slug, "deleted-category"],
    });
    const job = (await imageJobService.claimNext([Model.Z_IMAGE]))!;

    const image = await imageJobService.complete(job, await pngResult());

    const saved = await prisma.generatedImage.findUniqueOrThrow({
      where: { id: image.id },
      include: { categories: { select: { slug: true } } },
    });
    expect(saved.categories).toEqual([{ slug: category.slug }]);
  });

  test("서버를 기다린 작업은 끝나면 알린다", async () => {
    vi.mocked(checkLocalModelHealth).mockResolvedValue(false);
    const user = await createUser(100);
    await enqueueLocal(user.id);
    const job = (await imageJobService.claimNext([Model.Z_IMAGE]))!;

    const image = await imageJobService.complete(job, await pngResult());

    const notifications = await prisma.notification.findMany({
      where: { userId: user.id },
    });
    expect(notifications).toMatchObject([
      { type: NotificationType.GENERATION_DONE, imageId: image.id },
    ]);
  });
});

describe("만료와 복구", () => {
  test("기한이 지난 대기 작업은 만료하고 환불하며 알린다", async () => {
    const user = await createUser(0);
    const row = await createJobRow({
      userId: user.id,
      creditCost: LOCAL_COST,
      expiresAt: new Date(Date.now() - 1000),
    });

    expect(await imageJobService.expireOverdue()).toBe(1);
    expect(await imageJobService.expireOverdue()).toBe(0);

    expect((await jobOf(row.id)).status).toBe(ImageJobStatus.EXPIRED);
    expect(await creditsOf(user.id)).toBe(LOCAL_COST);
    expect(
      await prisma.notification.count({
        where: { userId: user.id, type: NotificationType.GENERATION_FAILED },
      }),
    ).toBe(1);
  });

  test("재시작하면 로컬 작업은 대기열로 되돌리고 클라우드 작업은 실패·환불한다", async () => {
    const user = await createUser(0);
    const tenMinutesAgo = new Date(Date.now() - 10 * 60_000);
    const running = {
      userId: user.id,
      status: ImageJobStatus.RUNNING,
      attempts: 1,
    };
    const local = await createJobRow({
      ...running,
      externalId: "comfy-prompt-1",
      startedAt: tenMinutesAgo,
    });
    const interruptedCloud = await createJobRow({
      ...running,
      model: Model.DALL_E_3,
      creditCost: CLOUD_COST,
      startedAt: tenMinutesAgo,
    });
    // 이 프로세스가 뜬 뒤 접수한 클라우드 작업은 지금 실행 중이므로 건드리지 않는다.
    const freshCloud = await createJobRow({
      ...running,
      model: Model.DALL_E_3,
      creditCost: CLOUD_COST,
      startedAt: new Date(),
    });

    const result = await imageJobService.recoverInterrupted(
      new Date(Date.now() - 60_000),
    );

    expect(result).toEqual({ requeued: 1, failed: 1 });
    // ComfyUI prompt_id를 남겨 다음 시도에서 이어 받는다.
    expect(await jobOf(local.id)).toMatchObject({
      status: ImageJobStatus.PENDING,
      externalId: "comfy-prompt-1",
      attempts: 1,
    });
    expect((await jobOf(interruptedCloud.id)).status).toBe(
      ImageJobStatus.FAILED,
    );
    expect((await jobOf(freshCloud.id)).status).toBe(ImageJobStatus.RUNNING);
    expect(await creditsOf(user.id)).toBe(CLOUD_COST);
  });

  test("오래 응답이 없는 실행 중 작업만 정리한다", async () => {
    const user = await createUser(0);
    const running = {
      userId: user.id,
      status: ImageJobStatus.RUNNING,
      attempts: 1,
      startedAt: new Date(),
    };
    const staleLocal = await createJobRow(running);
    const freshLocal = await createJobRow(running);
    const staleCloud = await createJobRow({
      ...running,
      model: Model.DALL_E_3,
      creditCost: CLOUD_COST,
    });
    const twentyMinutesAgo = new Date(Date.now() - 20 * 60_000);
    for (const { id } of [staleLocal, staleCloud]) {
      await prisma.imageJob.update({
        where: { id },
        data: { updatedAt: twentyMinutesAgo },
      });
    }

    expect(await imageJobService.recoverStale(15 * 60_000)).toBe(2);

    expect((await jobOf(staleLocal.id)).status).toBe(ImageJobStatus.PENDING);
    expect((await jobOf(freshLocal.id)).status).toBe(ImageJobStatus.RUNNING);
    expect((await jobOf(staleCloud.id)).status).toBe(ImageJobStatus.FAILED);
    expect(await creditsOf(user.id)).toBe(CLOUD_COST);
  });
});

describe("클라우드 하루 한도", () => {
  test("클라우드 작업은 대기 없이 실행 중으로 만든다", async () => {
    const user = await createUser(100);

    const { job, dto } = await startCloud(user.id);

    expect(job).toMatchObject({
      status: ImageJobStatus.RUNNING,
      attempts: 1,
      creditCost: CLOUD_COST,
    });
    expect(dto.position).toBeNull();
    expect(await creditsOf(user.id)).toBe(100 - CLOUD_COST);
  });

  test("동시에 몰려도 한도만큼만 접수한다", async () => {
    await cloudLimitService.updateDailyLimit(2);
    // 크레딧 부족으로 거절되지 않도록 사용자를 나누고 잔액을 넉넉히 준다.
    const users = await Promise.all(
      Array.from({ length: 6 }, () => createUser(100)),
    );

    const results = await Promise.allSettled(
      users.map((user) => startCloud(user.id)),
    );

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(2);
    expect(rejectedCodes(results)).toEqual(
      Array(4).fill("CLOUD_DAILY_LIMIT_EXCEEDED"),
    );
    const credits = await Promise.all(users.map((user) => creditsOf(user.id)));
    expect(credits.reduce((sum, value) => sum + value, 0)).toBe(
      600 - 2 * CLOUD_COST,
    );
  });

  test("실패해 환불한 작업은 한도에 세지 않는다", async () => {
    await cloudLimitService.updateDailyLimit(1);
    const user = await createUser(100);
    const { job } = await startCloud(user.id);
    await expect(startCloud(user.id)).rejects.toMatchObject({
      code: "CLOUD_DAILY_LIMIT_EXCEEDED",
    });

    await imageJobService.failRunning(job, "공급자 오류");

    await expect(startCloud(user.id)).resolves.toBeDefined();
  });

  test("KST 어제 접수한 작업은 세지 않는다", async () => {
    await cloudLimitService.updateDailyLimit(1);
    const user = await createUser(100);
    await createJobRow({
      userId: user.id,
      model: Model.DALL_E_3,
      status: ImageJobStatus.SUCCEEDED,
      createdAt: new Date(kstDayStart(toKstDateKey()).getTime() - 1),
    });

    await expect(startCloud(user.id)).resolves.toBeDefined();
  });

  test("한도가 0이면 클라우드만 막고 로컬 모델은 받는다", async () => {
    await cloudLimitService.updateDailyLimit(0);
    const user = await createUser(100);

    await expect(startCloud(user.id)).rejects.toMatchObject({
      code: "CLOUD_DAILY_LIMIT_EXCEEDED",
      message: expect.stringContaining("지금은"),
    });
    await expect(enqueueLocal(user.id)).resolves.toBeDefined();
  });

  test("제한 없음이면 세지 않는다", async () => {
    await cloudLimitService.updateDailyLimit(null);
    const user = await createUser(1000);

    for (let i = 0; i < 4; i += 1) await startCloud(user.id);

    expect(await creditsOf(user.id)).toBe(1000 - 4 * CLOUD_COST);
  });
});

describe("기록", () => {
  test("상태별 개수와 쓴·잡힌·돌려받은 크레딧을 센다", async () => {
    const user = await createUser(0);
    const rows = [
      { status: ImageJobStatus.SUCCEEDED, creditCost: 10 },
      { status: ImageJobStatus.PENDING, creditCost: 5 },
      { status: ImageJobStatus.FAILED, creditCost: 20 },
      { status: ImageJobStatus.EXPIRED, creditCost: 5 },
      { status: ImageJobStatus.CANCELED, creditCost: 10 },
    ];
    for (const row of rows) await createJobRow({ userId: user.id, ...row });

    const history = await imageJobService.historyForUser(user.id, {
      page: 1,
      limit: 2,
      filter: "all",
    });

    expect(history.summary).toEqual({
      total: 5,
      active: 1,
      succeeded: 1,
      failed: 2,
      canceled: 1,
      spentCredits: 10,
      reservedCredits: 5,
      refundedCredits: 35,
    });
    expect(history.jobs).toHaveLength(2);
    expect(history.hasNextPage).toBe(true);

    const failed = await imageJobService.historyForUser(user.id, {
      page: 1,
      limit: 10,
      filter: "failed",
    });
    expect(failed.jobs.map((job) => job.status).sort()).toEqual([
      ImageJobStatus.EXPIRED,
      ImageJobStatus.FAILED,
    ]);
  });

  test("목록은 진행 중 작업과 하루 안에 끝난 작업만 보여준다", async () => {
    const user = await createUser(0);
    const pending = await createJobRow({ userId: user.id });
    const recent = await createJobRow({
      userId: user.id,
      status: ImageJobStatus.SUCCEEDED,
      finishedAt: new Date(Date.now() - 60 * 60_000),
    });
    await createJobRow({
      userId: user.id,
      status: ImageJobStatus.SUCCEEDED,
      finishedAt: new Date(Date.now() - 25 * 60 * 60_000),
    });

    const jobs = await imageJobService.listForUser(user.id);

    expect(jobs.map((job) => job.id)).toEqual([recent.id, pending.id]);
  });
});
