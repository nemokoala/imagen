import { prisma } from "@/lib/prisma";
import {
  ImageJobKind,
  ImageJobStatus,
  NotificationType,
  type ImageJob,
  type Prisma,
} from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { MODEL_CREDIT_SETTINGS } from "@/constants/credit.constants";
import {
  CLOUD_MODELS,
  LOCAL_MODELS,
  isLocalModel,
  type CloudModel,
  type LocalModel,
} from "@/constants/model.constants";
import { kstDayStart, toKstDateKey } from "@/lib/date/kst";
import { ImageRatio } from "@/types/image.interfaces";
import type {
  ImageJob as ImageJobDto,
  ImageJobHistoryFilter,
  ImageJobHistoryResponse,
} from "@/types/imageJob.interfaces";
import { creditSettingsService } from "../../admin/creditSettingsService";
import { creditService } from "../../credit/creditService";
import { notificationService } from "../../notification/notificationService";
import { imageGenerationService } from "../imageGenerationService";
import {
  deleteEditInputs,
  parseEditInputs,
  saveEditInputs,
  type EditJobInputs,
  type EditUploads,
} from "./jobInputs";
import {
  checkLocalModelHealth,
  getCachedLocalModelHealth,
} from "./localHealth";

const positiveIntEnv = (name: string, fallback: number) => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

export const IMAGE_JOB_TTL_HOURS = positiveIntEnv("IMAGE_JOB_TTL_HOURS", 72);
const MAX_ACTIVE_PER_USER = positiveIntEnv("IMAGE_JOB_MAX_PER_USER", 5);
const MAX_ACTIVE_TOTAL = positiveIntEnv("IMAGE_JOB_MAX_TOTAL", 100);
const MAX_CATEGORY_SLUGS = 10;
const RECENT_FINISHED_MS = 24 * 60 * 60_000;
const LIST_LIMIT = 20;
// 접수 직전에 워커가 확인한 결과가 있으면 그대로 쓴다.
const ENQUEUE_HEALTH_MAX_AGE_MS = 15_000;

const ACTIVE_STATUSES = [ImageJobStatus.PENDING, ImageJobStatus.RUNNING];
// 클라우드 작업은 대기열에 서지 않으므로 대기 순번은 로컬 모델 작업끼리만 센다.
const QUEUED_MODELS: string[] = [...LOCAL_MODELS];
const CLOUD_RUNNING_PROGRESS = "이미지를 생성하는 중입니다...";
// 클라우드 하루 한도는 공급자 비용이 나갔거나 나갈 작업만 센다. 실패한 생성은 세지 않는다.
const CLOUD_COUNTED_STATUSES = [
  ImageJobStatus.SUCCEEDED,
  ImageJobStatus.RUNNING,
];

const cloudCountedSince = (since: Date): Prisma.ImageJobWhereInput => ({
  model: { in: [...CLOUD_MODELS] },
  status: { in: CLOUD_COUNTED_STATUSES },
  createdAt: { gte: since },
});
// 이 상태로 끝난 작업은 모두 선차감한 크레딧을 돌려받았다.
const REFUNDED_STATUSES = [
  ImageJobStatus.FAILED,
  ImageJobStatus.CANCELED,
  ImageJobStatus.EXPIRED,
];

const HISTORY_FILTER_STATUSES: Record<
  ImageJobHistoryFilter,
  ImageJobStatus[] | null
> = {
  all: null,
  active: ACTIVE_STATUSES,
  succeeded: [ImageJobStatus.SUCCEEDED],
  failed: [ImageJobStatus.FAILED, ImageJobStatus.EXPIRED],
  canceled: [ImageJobStatus.CANCELED],
};

export const isImageJobHistoryFilter = (
  value: string,
): value is ImageJobHistoryFilter => value in HISTORY_FILTER_STATUSES;

// size: 편집 결과는 원본 비율을 따라 ratio(가장 가까운 비율)와 실제 모양이 다를 수 있다.
// 결과 화면 틀은 실제 크기로 잡아야 하므로 같이 내려준다.
const imageSelect = {
  image: { select: { id: true, imageUrl: true, ratio: true, size: true } },
};

/** 로컬 실행(localRunners)과 클라우드 실행(cloudRunners)이 complete에 넘기는 결과 */
export interface ImageRunResult {
  buffer: Buffer;
  size: string;
  translatedPrompt?: string;
  /** 프롬프트 보정으로 생성에 쓴 묘사(jobPromptEnhancer). 워커·클라우드 실행이 결과에 붙여 넘긴다. */
  enhancedPrompt?: string;
  /** 결과 비율이 요청과 다를 때(편집은 원본 비율을 따른다) */
  ratio?: ImageRatio;
  /** 갤러리에 저장할 모델 이름이 작업 모델과 다를 때 */
  model?: string;
}

/** 다른 워커가 이미 가져갔거나 끝낸 작업. 결과를 버린다. */
export class StaleImageJobError extends Error {
  constructor(jobId: number) {
    super(`image job ${jobId} was taken over`);
    this.name = "StaleImageJobError";
  }
}

// 가져갈 때 늘린 attempts가 그대로일 때만 이 워커가 작업의 주인이다(펜싱 토큰).
const ownedBy = (job: ImageJob): Prisma.ImageJobWhereInput => ({
  id: job.id,
  status: ImageJobStatus.RUNNING,
  attempts: job.attempts,
});

const parseSlugs = (value: Prisma.JsonValue | null): string[] =>
  Array.isArray(value)
    ? value.filter((slug): slug is string => typeof slug === "string")
    : [];

type JobWithImage = ImageJob & {
  image: { id: number; imageUrl: string; ratio: string; size: string } | null;
};

function toDto(job: JobWithImage, position: number | null): ImageJobDto {
  const waitingForServer =
    job.status === ImageJobStatus.PENDING &&
    isLocalModel(job.model) &&
    getCachedLocalModelHealth(job.model) === false;

  return {
    id: job.id,
    kind: job.kind,
    model: job.model,
    prompt: job.prompt,
    enhancePrompt: job.enhancePrompt,
    enhancedPrompt: job.enhancedPrompt,
    ratio: job.ratio as ImageRatio,
    status: job.status,
    creditCost: job.creditCost,
    progress: job.progress,
    error: job.error,
    position: job.status === ImageJobStatus.PENDING ? position : null,
    waitingForServer,
    image: job.image
      ? { ...job.image, ratio: job.image.ratio as ImageRatio }
      : null,
    createdAt: job.createdAt.toISOString(),
    finishedAt: job.finishedAt?.toISOString() ?? null,
    expiresAt: job.expiresAt.toISOString(),
  };
}

/** 대기 순번은 전체 진행 중 작업 가운데 내 앞에 몇 개가 있는지로 센다. */
async function withPositions(jobs: JobWithImage[]): Promise<ImageJobDto[]> {
  const activeIds = jobs.some((job) => job.status === ImageJobStatus.PENDING)
    ? (
        await prisma.imageJob.findMany({
          where: {
            status: { in: ACTIVE_STATUSES },
            model: { in: QUEUED_MODELS },
          },
          select: { id: true },
          orderBy: { id: "asc" },
        })
      ).map(({ id }) => id)
    : [];

  return jobs.map((job) => toDto(job, activeIds.indexOf(job.id)));
}

/**
 * 상태를 바꾼 경우에만 같은 트랜잭션에서 환불한다. 두 번 불려도 한 번만 돌려준다.
 * 상태 조건이 1차 방어이고, 원장의 (작업, 환불) 유니크 제약이 2차 방어다(creditService.refundJob).
 * 잠금 순서는 작업 행 → 사용자 행이다. 회원 탈퇴·워커의 실패 처리와 같다.
 */
async function closeWithRefund(
  job: ImageJob,
  where: Prisma.ImageJobWhereInput,
  status: ImageJobStatus,
  reason: string,
): Promise<boolean> {
  const closed = await prisma.$transaction(async (tx) => {
    const { count } = await tx.imageJob.updateMany({
      where: { ...where, id: job.id },
      data: {
        status,
        error: reason.slice(0, 255),
        progress: null,
        finishedAt: new Date(),
      },
    });
    if (count !== 1) return false;

    await creditService.refundJob(tx, job);
    return true;
  });
  // 끝난 작업은 다시 실행되지 않으므로 편집 입력 파일을 지운다.
  if (closed) await deleteEditInputs(job.inputs);
  return closed;
}

const isEdit = (job: ImageJob) => job.kind === ImageJobKind.EDIT;

// Prisma JSON 컬럼은 인터페이스 타입을 받지 않으므로 같은 모양의 평범한 객체로 옮긴다.
const toJsonInputs = (inputs: EditJobInputs): Prisma.InputJsonObject => ({
  dir: inputs.dir,
  source: { ...inputs.source },
  references: inputs.references.map((reference) => ({ ...reference })),
  ...(inputs.mask ? { mask: { ...inputs.mask } } : {}),
});

interface CreateJobParams {
  userId: number;
  kind: ImageJobKind;
  model: LocalModel | CloudModel;
  prompt: string;
  ratio: ImageRatio;
  categorySlugs?: string[];
  inputs?: EditJobInputs;
  /** 프롬프트 보정 여부. 생성은 묘사로, 편집은 지시문으로 보정한다. */
  enhancePrompt?: boolean;
}

/**
 * 클라우드 모델 하루 한도(credit_settings.cloudDailyLimit)를 확인한다.
 * 설정 행을 잠가 동시에 들어온 클라우드 접수를 한 줄로 세운다. 잠그지 않으면 여러 요청이 함께
 * "아직 남음"을 보고 한도를 넘긴다. 잠근 뒤에 세므로 앞선 접수가 커밋한 작업까지 보인다.
 * 설정 행은 createJob 앞부분의 getCreditSettings가 없으면 만들어 둔다(없는 행은 잠글 수 없다).
 */
async function assertCloudDailyLimit(tx: Prisma.TransactionClient) {
  const [row] = await tx.$queryRaw<{ cloudDailyLimit: number | null }[]>`
    SELECT cloudDailyLimit FROM credit_settings WHERE id = 1 FOR UPDATE`;
  const limit = row?.cloudDailyLimit ?? null;
  if (limit === null) return;

  const used = await tx.imageJob.count({
    where: cloudCountedSince(kstDayStart(toKstDateKey())),
  });
  if (used >= limit) {
    throw new ApiError(
      limit === 0
        ? "지금은 클라우드 모델로 생성할 수 없습니다. 로컬 모델을 이용해주세요."
        : "오늘 클라우드 모델 생성 한도에 도달했습니다. 내일 다시 시도하거나 로컬 모델을 이용해주세요.",
      429,
      "CLOUD_DAILY_LIMIT_EXCEEDED",
    );
  }
}

/**
 * 한도 확인 → 크레딧 선차감 → 작업 생성. 생성·편집 접수와 클라우드 생성이 함께 쓴다.
 * 로컬 모델은 대기(PENDING)로 만들어 워커가 가져가고, 클라우드 모델은 접수한 프로세스가 바로 실행하므로
 * 처음부터 실행 중(RUNNING, 시도 1회)으로 만든다. 워커는 클라우드 작업을 가져가지 않는다.
 */
async function createJob(params: CreateJobParams): Promise<ImageJob> {
  const {
    userId,
    kind,
    model,
    prompt,
    ratio,
    categorySlugs = [],
    inputs,
    enhancePrompt = false,
  } = params;

  const [userActive, totalActive] = await Promise.all([
    prisma.imageJob.count({
      where: { userId, status: { in: ACTIVE_STATUSES } },
    }),
    prisma.imageJob.count({ where: { status: { in: ACTIVE_STATUSES } } }),
  ]);
  if (userActive >= MAX_ACTIVE_PER_USER) {
    throw new ApiError(
      `대기 중인 작업은 ${MAX_ACTIVE_PER_USER}개까지 둘 수 있습니다. 앞선 작업이 끝난 뒤 다시 시도해주세요.`,
      429,
      "IMAGE_JOB_USER_LIMIT",
    );
  }
  if (totalActive >= MAX_ACTIVE_TOTAL) {
    throw new ApiError(
      "생성 대기열이 가득 찼습니다. 잠시 후 다시 시도해주세요.",
      429,
      "IMAGE_JOB_QUEUE_FULL",
    );
  }

  const settings = await creditSettingsService.getCreditSettings();
  const creditCost = settings[MODEL_CREDIT_SETTINGS[model].creditKey];
  const queued = isLocalModel(model);
  const serverOnline = queued
    ? await checkLocalModelHealth(model, ENQUEUE_HEALTH_MAX_AGE_MS)
    : true;

  // 크레딧을 먼저 잡아 둔다(creditService.chargeJob). 잠근 잔액으로 확인하고 같은 잔액을 기준으로 바꾸므로
  // 동시 요청에도 음수가 되지 않는다. 원장의 차감 행이 작업을 가리키므로 작업 행을 만든 뒤에 차감한다.
  // 설정 행 → 사용자 행 순서로 잠근다. 다른 트랜잭션은 둘 중 하나만 잠가 순서가 엇갈리지 않는다.
  return prisma.$transaction(async (tx) => {
    if (!queued) await assertCloudDailyLimit(tx);

    // 작업 행(사용자를 가리키는 자식 행)을 넣기 전에 사용자 행을 잠근다. 먼저 넣으면 FK 검사의 공유 잠금을
    // 같은 계정의 두 요청이 함께 잡은 채 배타 잠금으로 올리려다 데드락이 난다.
    // 잠근 잔액으로 먼저 걸러 작업 행을 넣었다가 되돌리지 않는다. 최종 확인은 아래 chargeJob이 한다.
    // deletedAt: 탈퇴 직전에 인증을 통과한 요청이 탈퇴 뒤에 접수되지 않게 한다. 잔액이 0이어도 비용 0으로
    // 설정한 모델은 통과하므로 잔액만으로는 막지 못한다.
    const user = await creditService.lockUser(tx, userId);
    if (!user || user.deletedAt || user.credits < creditCost) {
      throw new ApiError("크레딧이 부족합니다.", 400, "INSUFFICIENT_CREDITS");
    }
    const job = await tx.imageJob.create({
      data: {
        userId,
        kind,
        model,
        prompt,
        enhancePrompt,
        ratio,
        categorySlugs: categorySlugs.length ? categorySlugs : undefined,
        inputs: inputs ? toJsonInputs(inputs) : undefined,
        creditCost,
        notifyOnFinish: !serverOnline,
        expiresAt: new Date(Date.now() + IMAGE_JOB_TTL_HOURS * 60 * 60_000),
        ...(queued
          ? {}
          : {
              status: ImageJobStatus.RUNNING,
              attempts: 1,
              startedAt: new Date(),
              progress: CLOUD_RUNNING_PROGRESS,
            }),
      },
    });

    // 위에서 같은 잠금 아래 걸렀으므로 false가 될 일은 없다. 되면 던져 작업 행도 함께 되돌린다.
    if (!(await creditService.chargeJob(tx, job))) {
      throw new ApiError("크레딧이 부족합니다.", 400, "INSUFFICIENT_CREDITS");
    }
    return job;
  });
}

/**
 * 편집 접수. 입력 이미지를 먼저 디스크에 저장하고, 크레딧이 부족하거나 한도에 걸려
 * 작업을 만들지 못하면 저장한 파일을 지운다. 만든 뒤에는 작업이 끝날 때(완료·실패·취소·만료) 지운다.
 */
async function createEditJob(input: {
  userId: number;
  model: LocalModel | CloudModel;
  prompt: string;
  uploads: EditUploads;
  enhancePrompt?: boolean;
}): Promise<ImageJob> {
  const inputs = await saveEditInputs(input.uploads);
  try {
    return await createJob({
      userId: input.userId,
      kind: ImageJobKind.EDIT,
      model: input.model,
      prompt: input.prompt,
      // 편집 결과 비율은 원본을 따른다. 실제 비율은 완료할 때 결과 이미지로 정한다.
      ratio: ImageRatio.RATIO_1_1,
      inputs,
      enhancePrompt: input.enhancePrompt,
    });
  } catch (error) {
    await deleteEditInputs(inputs);
    throw error;
  }
}

async function toNewJobDto(job: ImageJob): Promise<ImageJobDto> {
  const ahead =
    job.status === ImageJobStatus.PENDING
      ? await prisma.imageJob.count({
          where: {
            status: { in: ACTIVE_STATUSES },
            model: { in: QUEUED_MODELS },
            id: { lt: job.id },
          },
        })
      : null;
  return toDto({ ...job, image: null }, ahead);
}

const toCategorySlugs = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((slug): slug is string => typeof slug === "string")
        .slice(0, MAX_CATEGORY_SLUGS)
    : [];

/**
 * 외부 API 호출은 이어 받을 ID(ComfyUI의 prompt_id 같은 것)가 없다. 다시 부르면 비용을 두 번 내므로
 * 끊긴 클라우드 작업은 대기열로 되돌리지 않고 실패로 끝내 환불한다.
 */
async function failInterruptedCloudJobs(
  where: Prisma.ImageJobWhereInput,
  reason: string,
): Promise<number> {
  const jobs = await prisma.imageJob.findMany({
    where: {
      ...where,
      status: ImageJobStatus.RUNNING,
      model: { in: [...CLOUD_MODELS] },
    },
    take: 50,
  });

  let failed = 0;
  for (const job of jobs) {
    // 찾은 뒤 그사이 끝난 작업은 펜싱 조건에 걸려 건너뛴다.
    if (await closeWithRefund(job, ownedBy(job), ImageJobStatus.FAILED, reason))
      failed++;
  }
  return failed;
}

async function notify(
  job: ImageJob,
  type: NotificationType,
  message: string,
  imageId?: number,
) {
  try {
    await notificationService.createSystemNotification({
      userId: job.userId,
      type,
      message,
      imageId,
    });
  } catch (error) {
    console.error("[image-job] 알림 생성 실패:", job.id, error);
  }
}

export const imageJobService = {
  async enqueue(input: {
    userId: number;
    model: LocalModel;
    prompt: string;
    ratio: ImageRatio;
    categorySlugs: unknown;
    enhancePrompt?: boolean;
  }): Promise<ImageJobDto> {
    const job = await createJob({
      ...input,
      kind: ImageJobKind.GENERATE,
      categorySlugs: toCategorySlugs(input.categorySlugs),
    });
    return toNewJobDto(job);
  },

  /**
   * 클라우드 모델 생성 접수. 크레딧을 잡고 실행 중인 작업을 만들어 돌려준다.
   * 실행은 호출한 쪽(cloudJobRunner)이 곧바로 시작한다. 화면은 로컬 작업처럼 작업 상태를 조회한다.
   */
  async startCloudJob(input: {
    userId: number;
    model: CloudModel;
    prompt: string;
    ratio: ImageRatio;
    categorySlugs: unknown;
    enhancePrompt?: boolean;
  }): Promise<{ job: ImageJob; dto: ImageJobDto }> {
    const job = await createJob({
      ...input,
      kind: ImageJobKind.GENERATE,
      categorySlugs: toCategorySlugs(input.categorySlugs),
    });
    return { job, dto: await toNewJobDto(job) };
  },

  /** 로컬 모델 편집 접수. 대기열에 넣고 워커가 AI 서버가 켜지면 처리한다. */
  async enqueueEdit(input: {
    userId: number;
    model: LocalModel;
    prompt: string;
    uploads: EditUploads;
    enhancePrompt?: boolean;
  }): Promise<ImageJobDto> {
    return toNewJobDto(await createEditJob(input));
  },

  /**
   * 클라우드 모델 편집 접수. 생성(startCloudJob)처럼 실행 중인 작업을 만들고,
   * 실행은 호출한 쪽(cloudJobRunner)이 곧바로 시작한다.
   */
  async startCloudEditJob(input: {
    userId: number;
    model: CloudModel;
    prompt: string;
    uploads: EditUploads;
    enhancePrompt?: boolean;
  }): Promise<{ job: ImageJob; dto: ImageJobDto }> {
    const job = await createEditJob(input);
    return { job, dto: await toNewJobDto(job) };
  },

  async listForUser(userId: number): Promise<ImageJobDto[]> {
    const jobs = await prisma.imageJob.findMany({
      where: {
        userId,
        OR: [
          { status: { in: ACTIVE_STATUSES } },
          { finishedAt: { gte: new Date(Date.now() - RECENT_FINISHED_MS) } },
        ],
      },
      orderBy: { id: "desc" },
      take: LIST_LIMIT,
      include: imageSelect,
    });
    return withPositions(jobs);
  },

  /** 프로필의 대기열 기록 탭: 내 요청 전체를 최신순으로, 상태별 개수·크레딧 합계와 함께 돌려준다. */
  async historyForUser(
    userId: number,
    {
      page,
      limit,
      filter,
    }: { page: number; limit: number; filter: ImageJobHistoryFilter },
  ): Promise<Omit<ImageJobHistoryResponse, "success">> {
    const statuses = HISTORY_FILTER_STATUSES[filter];
    const where: Prisma.ImageJobWhereInput = {
      userId,
      ...(statuses ? { status: { in: statuses } } : {}),
    };

    const [jobs, totalCount, byStatus] = await Promise.all([
      prisma.imageJob.findMany({
        where,
        orderBy: { id: "desc" },
        skip: (page - 1) * limit,
        take: limit,
        include: imageSelect,
      }),
      prisma.imageJob.count({ where }),
      prisma.imageJob.groupBy({
        by: ["status"],
        where: { userId },
        _count: { _all: true },
        _sum: { creditCost: true },
      }),
    ]);

    const countOf = (list: ImageJobStatus[]) =>
      byStatus
        .filter((row) => list.includes(row.status))
        .reduce((sum, row) => sum + row._count._all, 0);
    const creditsOf = (list: ImageJobStatus[]) =>
      byStatus
        .filter((row) => list.includes(row.status))
        .reduce((sum, row) => sum + (row._sum.creditCost ?? 0), 0);

    return {
      jobs: await withPositions(jobs),
      totalCount,
      currentPage: page,
      hasNextPage: page * limit < totalCount,
      summary: {
        total: countOf(Object.values(ImageJobStatus)),
        active: countOf(ACTIVE_STATUSES),
        succeeded: countOf([ImageJobStatus.SUCCEEDED]),
        failed: countOf([ImageJobStatus.FAILED, ImageJobStatus.EXPIRED]),
        canceled: countOf([ImageJobStatus.CANCELED]),
        spentCredits: creditsOf([ImageJobStatus.SUCCEEDED]),
        reservedCredits: creditsOf(ACTIVE_STATUSES),
        refundedCredits: creditsOf(REFUNDED_STATUSES),
      },
    };
  },

  async cancel(userId: number, jobId: number): Promise<ImageJobDto> {
    const job = await prisma.imageJob.findFirst({
      where: { id: jobId, userId },
    });
    if (!job) {
      throw new ApiError(
        "작업을 찾을 수 없습니다.",
        404,
        "IMAGE_JOB_NOT_FOUND",
      );
    }

    const canceled = await closeWithRefund(
      job,
      { status: ImageJobStatus.PENDING },
      ImageJobStatus.CANCELED,
      "사용자가 취소했습니다.",
    );
    if (!canceled) {
      throw new ApiError(
        "이미 시작했거나 끝난 작업은 취소할 수 없습니다.",
        409,
        "IMAGE_JOB_NOT_CANCELABLE",
      );
    }

    const updated = await prisma.imageJob.findUniqueOrThrow({
      where: { id: jobId },
      include: imageSelect,
    });
    return toDto(updated, null);
  },

  /** since 이후 접수한 클라우드 작업 중 하루 한도에 세는 것(성공·진행 중)의 모델별 개수 */
  async cloudUsageSince(since: Date): Promise<Record<string, number>> {
    const rows = await prisma.imageJob.groupBy({
      by: ["model"],
      where: cloudCountedSince(since),
      _count: { _all: true },
    });
    return Object.fromEntries(rows.map((row) => [row.model, row._count._all]));
  },

  /** 대기 중인 작업이 있는 모델 목록. 워커는 이 모델들의 서버만 확인한다. */
  async pendingModels(): Promise<string[]> {
    const rows = await prisma.imageJob.findMany({
      where: { status: ImageJobStatus.PENDING, expiresAt: { gt: new Date() } },
      distinct: ["model"],
      select: { model: true },
    });
    return rows.map(({ model }) => model);
  },

  /** 켜진 모델의 가장 오래된 작업을 가져간다. 조건부 갱신이라 두 워커가 같은 작업을 가져가지 않는다. */
  async claimNext(models: string[]): Promise<ImageJob | null> {
    for (let retry = 0; retry < 3; retry++) {
      const next = await prisma.imageJob.findFirst({
        where: {
          status: ImageJobStatus.PENDING,
          model: { in: models },
          expiresAt: { gt: new Date() },
        },
        orderBy: { id: "asc" },
      });
      if (!next) return null;

      const startedAt = new Date();
      const progress = "생성을 준비하는 중입니다...";
      const { count } = await prisma.imageJob.updateMany({
        where: { id: next.id, status: ImageJobStatus.PENDING },
        data: {
          status: ImageJobStatus.RUNNING,
          attempts: { increment: 1 },
          startedAt,
          progress,
        },
      });
      if (count === 1) {
        return {
          ...next,
          status: ImageJobStatus.RUNNING,
          attempts: next.attempts + 1,
          startedAt,
          progress,
        };
      }
    }
    return null;
  },

  async updateProgress(job: ImageJob, message: string): Promise<void> {
    await prisma.imageJob.updateMany({
      where: ownedBy(job),
      data: { progress: message.slice(0, 255) },
    });
  },

  async setExternalId(job: ImageJob, externalId: string): Promise<void> {
    await prisma.imageJob.updateMany({
      where: ownedBy(job),
      data: { externalId },
    });
  },

  /** 보정한 묘사를 남겨 재시도·재시작 때 다시 보정하지 않게 한다. 주인이 아니면(펜싱) 남기지 않는다. */
  async setEnhancedPrompt(
    job: ImageJob,
    enhancedPrompt: string,
  ): Promise<void> {
    await prisma.imageJob.updateMany({
      where: ownedBy(job),
      data: { enhancedPrompt },
    });
  },

  /** 이미지 저장과 작업 완료를 한 트랜잭션으로 묶어, 완료된 작업에 이미지가 없거나 이미지가 두 번 생기지 않게 한다. */
  async complete(job: ImageJob, result: ImageRunResult) {
    const imageUrl = await imageGenerationService.saveImageBufferToFileSystem(
      result.buffer,
      job.userId,
    );

    const image = await prisma.$transaction(async (tx) => {
      // 기다리는 동안 카테고리가 지워졌을 수 있으므로 남아 있는 것만 연결한다.
      const slugs = parseSlugs(job.categorySlugs);
      const categories = slugs.length
        ? await tx.category.findMany({
            where: { slug: { in: slugs } },
            select: { slug: true },
          })
        : [];

      const image = await tx.generatedImage.create({
        data: {
          userId: job.userId,
          prompt: job.prompt,
          translatedPrompt: result.translatedPrompt,
          enhancedPrompt: result.enhancedPrompt,
          imageUrl,
          model: result.model ?? job.model,
          size: result.size,
          ratio: result.ratio ?? job.ratio,
          ...(categories.length ? { categories: { connect: categories } } : {}),
        },
      });

      const { count } = await tx.imageJob.updateMany({
        where: ownedBy(job),
        data: {
          status: ImageJobStatus.SUCCEEDED,
          imageId: image.id,
          progress: null,
          error: null,
          finishedAt: new Date(),
        },
      });
      if (count !== 1) throw new StaleImageJobError(job.id);
      return image;
    });

    await deleteEditInputs(job.inputs);
    if (job.notifyOnFinish) {
      await notify(
        job,
        NotificationType.GENERATION_DONE,
        isEdit(job)
          ? "예약한 이미지 편집이 끝났어요."
          : "예약한 이미지가 완성됐어요.",
        image.id,
      );
    }
    return image;
  },

  async failRunning(job: ImageJob, reason: string): Promise<void> {
    const failed = await closeWithRefund(
      job,
      ownedBy(job),
      ImageJobStatus.FAILED,
      reason,
    );
    if (failed && job.notifyOnFinish) {
      await notify(
        job,
        NotificationType.GENERATION_FAILED,
        `예약한 이미지${isEdit(job) ? " 편집을 하지" : "를 만들지"} 못했어요. ${job.creditCost} 크레딧을 돌려드렸어요.`,
      );
    }
  },

  /** 서버 문제로 중단된 작업을 대기열로 되돌린다. prompt_id는 남겨 두어 다음 시도에서 이어 받는다. */
  async requeue(job: ImageJob, reason: string): Promise<void> {
    await prisma.imageJob.updateMany({
      where: ownedBy(job),
      data: { status: ImageJobStatus.PENDING, progress: reason.slice(0, 255) },
    });
  },

  /** 서버를 기다린 작업은 사용자가 화면을 떠났을 가능성이 높으므로 끝나면 알린다. */
  async markWaitingForServer(models: string[]): Promise<void> {
    await prisma.imageJob.updateMany({
      where: {
        status: ImageJobStatus.PENDING,
        model: { in: models },
        notifyOnFinish: false,
      },
      data: { notifyOnFinish: true },
    });
  },

  async expireOverdue(): Promise<number> {
    const overdue = await prisma.imageJob.findMany({
      where: { status: ImageJobStatus.PENDING, expiresAt: { lte: new Date() } },
      take: 50,
    });

    let expired = 0;
    for (const job of overdue) {
      const closed = await closeWithRefund(
        job,
        { status: ImageJobStatus.PENDING },
        ImageJobStatus.EXPIRED,
        `AI 서버가 ${IMAGE_JOB_TTL_HOURS}시간 동안 켜지지 않아 예약이 만료됐습니다.`,
      );
      if (!closed) continue;
      expired++;
      await notify(
        job,
        NotificationType.GENERATION_FAILED,
        `AI 서버가 ${IMAGE_JOB_TTL_HOURS}시간 동안 켜지지 않아 예약을 취소했어요. ${job.creditCost} 크레딧을 돌려드렸어요.`,
      );
    }
    return expired;
  },

  /** 진행 중인 편집 작업이 쓰는 입력 폴더. 이 밖의 폴더는 정리 대상이다. */
  async activeInputDirs(): Promise<Set<string>> {
    const rows = await prisma.imageJob.findMany({
      where: { status: { in: ACTIVE_STATUSES }, kind: ImageJobKind.EDIT },
      select: { inputs: true },
    });
    return new Set(
      rows
        .map((row) => parseEditInputs(row.inputs)?.dir)
        .filter((dir): dir is string => dir !== undefined),
    );
  },

  /**
   * 프로세스가 뜰 때 RUNNING으로 남은 작업을 정리한다(배포·재시작으로 끊긴 작업).
   * 로컬 작업은 대기열로 되돌리고, 클라우드 작업은 실패로 끝내 환불한다.
   * 워커는 프로세스 하나에서만 돈다는 전제다. 혹시 이전 프로세스가 살아 있어도 펜싱 토큰 때문에 결과를 덮어쓰지 못한다.
   * startedBefore: 이 프로세스가 뜬 뒤 접수해 지금 실행 중인 클라우드 작업은 건드리지 않는다.
   */
  async recoverInterrupted(
    startedBefore: Date,
  ): Promise<{ requeued: number; failed: number }> {
    const { count: requeued } = await prisma.imageJob.updateMany({
      where: { status: ImageJobStatus.RUNNING, model: { in: QUEUED_MODELS } },
      data: {
        status: ImageJobStatus.PENDING,
        progress: "서버가 재시작돼 다시 대기 중입니다.",
      },
    });
    const failed = await failInterruptedCloudJobs(
      { startedAt: { lt: startedBefore } },
      "서버가 재시작돼 생성이 중단됐습니다.",
    );
    return { requeued, failed };
  },

  /**
   * 완료·실패 기록이 DB 오류로 실패하면 작업이 RUNNING으로 남아 크레딧과 사용자 한도를 붙잡는다.
   * 진행 메시지가 오래 갱신되지 않은 작업만 되돌린다(A1111 한 번 요청이 최대 10분이라 그보다 길게 둔다).
   */
  async recoverStale(staleMs: number): Promise<number> {
    const staleBefore = new Date(Date.now() - staleMs);
    const { count } = await prisma.imageJob.updateMany({
      where: {
        status: ImageJobStatus.RUNNING,
        model: { in: QUEUED_MODELS },
        updatedAt: { lt: staleBefore },
      },
      data: {
        status: ImageJobStatus.PENDING,
        progress: "응답이 없어 다시 대기 중입니다.",
      },
    });
    // 클라우드 호출은 제한 시간(cloudRunners)이 이 기준보다 짧아서, 여기 걸린 작업은 결과 기록에 실패해 남은 것이다.
    const failed = await failInterruptedCloudJobs(
      { updatedAt: { lt: staleBefore } },
      "응답이 없어 생성을 중단했습니다.",
    );
    return count + failed;
  },
};
