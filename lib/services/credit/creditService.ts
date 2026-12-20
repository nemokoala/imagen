import { prisma } from "@/lib/prisma";
import {
  CreditTransactionType,
  Prisma,
  type CreditTransaction as CreditTransactionRow,
  type ImageJob,
} from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { ledgerIssues, summarizeLedger } from "@/lib/credit/ledgerCheck";
import type { AdminCreditAdjustment } from "@/lib/credit/adminAdjustment";
import type {
  AdminCreditTransaction,
  AdminCreditTransactionListResponse,
  CreditLedgerCheck,
  CreditReconciliation,
  CreditTransaction,
  CreditTransactionListResponse,
} from "@/types/credit.interfaces";

/**
 * 크레딧 원장. User.credits를 바꾸는 곳은 이 파일뿐이다(creditService.source.test.ts가 지킨다).
 *
 * 바꿀 때마다 같은 트랜잭션에서 순서대로 한다.
 * 1. 사용자 행을 잠그고(SELECT … FOR UPDATE) 최신 잔액과 원장 시작 표시를 읽는다.
 *    잠금 읽기는 트랜잭션의 스냅숏이 아니라 커밋된 최신 값을 읽으므로, 앞에서 다른 조회를 했어도 늦은 값을 보지 않는다.
 * 2. 원장을 시작하지 않은 계정이면 그 잔액을 기초 잔액(OPENING_BALANCE) 행으로 먼저 남긴다.
 * 3. 변동 행을 남긴다. 작업 하나의 차감·환불과 출석 기록 하나의 보상은 유니크 제약으로 한 줄만 남는다.
 * 4. 잠근 잔액이 그대로일 때만 새 잔액으로 바꾼다(비교 후 갱신).
 *
 * 차감은 잠근 잔액으로 모자란지 보고, 4번이 같은 잔액을 기준으로 한 문장에 바꾸므로 동시 요청에도 음수가 되지 않는다.
 * 같은 계정의 변경은 1번 잠금에서 한 줄로 서므로 원장 행의 id 순서가 곧 잔액이 바뀐 순서다.
 *
 * 작업·출석 기록처럼 원장 행이 가리킬 자식 행을 같은 트랜잭션에서 만들 때는 그 전에 lockUser로 사용자 행을 먼저 잠근다.
 * 자식 행을 먼저 넣으면 FK 검사가 사용자 행에 공유 잠금을 걸고, 같은 계정의 두 요청이 그 잠금을 배타 잠금으로
 * 올리려다 서로 기다려 데드락(1213)이 난다.
 */

type Tx = Prisma.TransactionClient;

export interface LockedUser {
  id: number;
  credits: number;
  deletedAt: Date | null;
  creditLedgerStartedAt: Date | null;
}

type ChangeFailure =
  "USER_NOT_FOUND" | "WITHDRAWN" | "INSUFFICIENT" | "DUPLICATE";

type ChangeResult =
  | { ok: true; transaction: CreditTransactionRow }
  | { ok: false; reason: ChangeFailure };

interface ChangeInput {
  userId: number;
  type: CreditTransactionType;
  /** 부호 있는 변동량. 함수면 잠근 잔액으로 정한다(탈퇴 소멸은 남은 잔액 전부). */
  amount: number | ((balance: number) => number);
  imageJobId?: number;
  attendanceCheckInId?: number;
  adminId?: number;
  memo?: string | null;
  /**
   * 탈퇴한 계정이면 바꾸지 않는다. 차감·출석·관리자 조정이 그렇다. 인증을 통과한 직후 탈퇴가 끼어든 요청을 막는다.
   * 환불과 탈퇴 소멸은 탈퇴 처리 안에서도 남긴다.
   */
  activeOnly: boolean;
}

async function lockUser(tx: Tx, userId: number): Promise<LockedUser | null> {
  const [row] = await tx.$queryRaw<LockedUser[]>`
    SELECT id, credits, deletedAt, creditLedgerStartedAt
    FROM \`User\` WHERE id = ${userId} FOR UPDATE`;
  return row ?? null;
}

/**
 * 원장의 유니크 제약((imageJobId, type), attendanceCheckInId)에 걸렸는지.
 * Next 개발 서버에서는 Prisma 모듈 인스턴스가 따로 생겨 instanceof가 false일 수 있으므로 코드 값으로 판별한다
 * (errorHandler와 같다).
 */
function isLedgerDuplicate(error: unknown): boolean {
  if (typeof error !== "object" || error === null) return false;
  const { code, meta } = error as {
    code?: unknown;
    meta?: { modelName?: unknown; target?: unknown };
  };
  if (code !== "P2002") return false;
  return (
    meta?.modelName === "CreditTransaction" ||
    String(meta?.target ?? "").includes("CreditTransaction")
  );
}

async function applyChange(tx: Tx, input: ChangeInput): Promise<ChangeResult> {
  const user = await lockUser(tx, input.userId);
  if (!user) return { ok: false, reason: "USER_NOT_FOUND" };
  if (input.activeOnly && user.deletedAt) {
    return { ok: false, reason: "WITHDRAWN" };
  }

  const amount =
    typeof input.amount === "function"
      ? input.amount(user.credits)
      : input.amount;
  if (!Number.isSafeInteger(amount)) {
    throw new Error(`크레딧 변동량이 정수가 아닙니다: ${amount}`);
  }
  const balanceAfter = user.credits + amount;
  if (balanceAfter < 0) return { ok: false, reason: "INSUFFICIENT" };

  // 원장 도입 전 계정. 배포 틈에 옛 코드가 바꾼 잔액까지 여기 들어가므로 원장 합계와 잔액이 맞는다.
  const startsNow = user.creditLedgerStartedAt === null;
  if (startsNow) {
    await tx.creditTransaction.create({
      data: {
        userId: user.id,
        type: CreditTransactionType.OPENING_BALANCE,
        amount: user.credits,
        balanceAfter: user.credits,
      },
    });
  }

  let transaction: CreditTransactionRow;
  try {
    transaction = await tx.creditTransaction.create({
      data: {
        userId: user.id,
        type: input.type,
        amount,
        balanceAfter,
        imageJobId: input.imageJobId,
        attendanceCheckInId: input.attendanceCheckInId,
        adminId: input.adminId,
        memo: input.memo ?? null,
      },
    });
  } catch (error) {
    if (!isLedgerDuplicate(error)) throw error;
    // 이미 남긴 변동이다. 잔액은 아직 바꾸지 않았으므로 그대로 알린다(MySQL은 실패한 문장만 되돌린다).
    if (!startsNow) return { ok: false, reason: "DUPLICATE" };
    // 원장을 이번에 시작했는데 같은 변동이 있다면 시작 표시와 행이 어긋난 상태다.
    // Prisma 오류(P2002)를 그대로 던지면 출석처럼 유니크 충돌을 "이미 받음"으로 읽는 호출부가 삼키므로 바꿔 던진다.
    throw new Error(
      `사용자 ${user.id}의 원장 시작 표시가 없는데 같은 변동 행이 있습니다.`,
      { cause: error },
    );
  }

  const { count } = await tx.user.updateMany({
    where: { id: user.id, credits: user.credits },
    data: {
      credits: balanceAfter,
      ...(startsNow ? { creditLedgerStartedAt: new Date() } : {}),
    },
  });
  // 잠근 행이라 늘 1이다. 0이면 잠그지 않은 쓰기가 끼어든 것이라 원장과 잔액이 어긋나지 않게 되돌린다.
  if (count !== 1) {
    throw new Error(`사용자 ${user.id}의 잔액이 잠근 뒤에 바뀌었습니다.`);
  }
  return { ok: true, transaction };
}

type JobRef = Pick<ImageJob, "id" | "userId" | "creditCost">;

const transactionInclude = {
  imageJob: {
    select: { id: true, kind: true, model: true, status: true, imageId: true },
  },
  attendanceCheckIn: { select: { dateKey: true } },
} satisfies Prisma.CreditTransactionInclude;

const adminTransactionInclude = {
  ...transactionInclude,
  admin: { select: { id: true, nickname: true } },
} satisfies Prisma.CreditTransactionInclude;

type TransactionWithRefs = Prisma.CreditTransactionGetPayload<{
  include: typeof transactionInclude;
}>;
type AdminTransactionWithRefs = Prisma.CreditTransactionGetPayload<{
  include: typeof adminTransactionInclude;
}>;

function toDto(row: TransactionWithRefs): CreditTransaction {
  return {
    id: row.id,
    type: row.type,
    amount: row.amount,
    balanceAfter: row.balanceAfter,
    createdAt: row.createdAt.toISOString(),
    job: row.imageJob
      ? {
          id: row.imageJob.id,
          kind: row.imageJob.kind,
          model: row.imageJob.model,
          status: row.imageJob.status,
          imageId: row.imageJob.imageId,
        }
      : null,
    attendanceDateKey: row.attendanceCheckIn?.dateKey ?? null,
  };
}

function toAdminDto(row: AdminTransactionWithRefs): AdminCreditTransaction {
  return { ...toDto(row), memo: row.memo, admin: row.admin };
}

/** 관리자 사용자 목록과 같은 칸. 크레딧 변경 응답도 이 모양으로 돌려준다. */
const adminUserSelect = {
  id: true,
  email: true,
  nickname: true,
  credits: true,
  role: true,
  provider: true,
  createdAt: true,
  updatedAt: true,
  profileImageUrl: true,
  deletedAt: true,
} satisfies Prisma.UserSelect;

/**
 * 사용자별 원장 상태를 읽는다. 사용자와 원장 행을 한 트랜잭션에서 읽어 같은 시점을 본다
 * (MySQL REPEATABLE READ에서는 트랜잭션의 읽기가 모두 처음 읽은 시점의 스냅숏을 쓴다).
 * 따로 읽으면 그 사이 들어온 차감 때문에 맞는 계정도 어긋나 보일 수 있다.
 * 행 사이 연결은 원장 행을 id 순서로 받아 summarizeLedger가 센다. 전체 대사(userIds 없음)는 원장 행을
 * 모두 받으므로 행 수에 비례한다. 화면에서는 한 사용자씩만 부른다(관리자 크레딧 관리 창).
 */
async function readLedgerStates(
  userIds?: number[],
): Promise<CreditLedgerCheck[]> {
  if (userIds && userIds.length === 0) return [];
  const [users, rows] = await prisma.$transaction([
    prisma.user.findMany({
      where: userIds ? { id: { in: userIds } } : undefined,
      select: { id: true, credits: true, creditLedgerStartedAt: true },
      orderBy: { id: "asc" },
    }),
    prisma.creditTransaction.findMany({
      where: userIds ? { userId: { in: userIds } } : undefined,
      select: { userId: true, amount: true, balanceAfter: true },
      orderBy: [{ userId: "asc" }, { id: "asc" }],
    }),
  ]);

  // 사용자마다 배열을 한 번만 만들고 이어 붙인다. 매번 펼쳐 새로 만들면 행 수의 제곱만큼 복사한다.
  const rowsByUser = new Map<number, typeof rows>();
  for (const row of rows) {
    const list = rowsByUser.get(row.userId);
    if (list) list.push(row);
    else rowsByUser.set(row.userId, [row]);
  }
  return users.map((user) => {
    const state = summarizeLedger(
      {
        id: user.id,
        credits: user.credits,
        started: user.creditLedgerStartedAt !== null,
      },
      rowsByUser.get(user.id) ?? [],
    );
    return { ...state, issues: ledgerIssues(state) };
  });
}

async function listPage<Row, Dto>(
  userId: number,
  { page, limit }: { page: number; limit: number },
  findMany: (args: {
    where: Prisma.CreditTransactionWhereInput;
    orderBy: Prisma.CreditTransactionOrderByWithRelationInput;
    skip: number;
    take: number;
  }) => Promise<Row[]>,
  toItem: (row: Row) => Dto,
) {
  const where = { userId };
  const [rows, totalCount] = await Promise.all([
    // 같은 계정의 변경은 사용자 행 잠금에서 한 줄로 서므로 id 순서가 잔액이 바뀐 순서다.
    // createdAt은 같은 밀리초에 여러 행(기초 잔액과 첫 변동)이 생기므로 쓰지 않는다.
    findMany({
      where,
      orderBy: { id: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.creditTransaction.count({ where }),
  ]);
  return {
    transactions: rows.map(toItem),
    totalCount,
    currentPage: page,
    hasNextPage: page * limit < totalCount,
  };
}

export const creditService = {
  /**
   * 사용자 행을 잠그고 최신 잔액을 읽는다. 원장 행이 가리킬 자식 행(작업·출석 기록)을 만들기 전에 부른다.
   * 없는 계정이면 null.
   */
  lockUser,

  /**
   * 생성·편집 접수 차감. createJob이 lockUser → 작업 행 생성 다음에 같은 트랜잭션에서 부른다.
   * 잔액이 모자라거나 탈퇴한 계정이면 아무것도 바꾸지 않고 false를 돌려준다. 호출부가 던져 작업 행까지 되돌린다.
   */
  async chargeJob(tx: Tx, job: JobRef): Promise<boolean> {
    const result = await applyChange(tx, {
      userId: job.userId,
      type: CreditTransactionType.GENERATION_CHARGE,
      amount: -job.creditCost,
      imageJobId: job.id,
      activeOnly: true,
    });
    if (result.ok) return true;
    if (result.reason === "DUPLICATE") {
      throw new Error(`작업 ${job.id}의 차감 기록이 이미 있습니다.`);
    }
    return false;
  },

  /**
   * 실패·취소·만료 환불. 작업 상태를 바꾼 같은 트랜잭션에서 부른다.
   * 이미 환불 행이 있으면 잔액을 바꾸지 않고 false를 돌려준다((imageJobId, type) 유니크).
   * 배포 틈에 옛 코드가 차감한 작업은 차감 행 없이 환불 행만 남는다. 그 차감은 기초 잔액에 들어 있다.
   */
  async refundJob(tx: Tx, job: JobRef): Promise<boolean> {
    const result = await applyChange(tx, {
      userId: job.userId,
      type: CreditTransactionType.GENERATION_REFUND,
      amount: job.creditCost,
      imageJobId: job.id,
      activeOnly: false,
    });
    if (result.ok) return true;
    if (result.reason === "DUPLICATE") return false;
    throw new Error(`작업 ${job.id}을 환불하지 못했습니다: ${result.reason}`);
  },

  /** 출석 보상. 출석 기록을 만든 같은 트랜잭션에서 부른다(lockUser → 출석 기록 → 이것). */
  async grantAttendanceReward(
    tx: Tx,
    checkIn: { id: number; userId: number; reward: number },
  ): Promise<void> {
    const result = await applyChange(tx, {
      userId: checkIn.userId,
      type: CreditTransactionType.ATTENDANCE_REWARD,
      amount: checkIn.reward,
      attendanceCheckInId: checkIn.id,
      activeOnly: true,
    });
    if (!result.ok) {
      throw new Error(
        `출석 ${checkIn.id}의 보상을 남기지 못했습니다: ${result.reason}`,
      );
    }
  },

  /**
   * 가입 지급. 사용자 행을 만든 같은 트랜잭션에서 부른다.
   * 지급액은 사용자 행에 이미 들어간 값(스키마 기본값 User.credits)이고, 원장을 이 행으로 시작한다.
   */
  async recordSignupBonus(
    tx: Tx,
    user: { id: number; credits: number },
  ): Promise<void> {
    await tx.creditTransaction.create({
      data: {
        userId: user.id,
        type: CreditTransactionType.SIGNUP_BONUS,
        amount: user.credits,
        balanceAfter: user.credits,
      },
    });
    const { count } = await tx.user.updateMany({
      where: {
        id: user.id,
        credits: user.credits,
        creditLedgerStartedAt: null,
      },
      data: { creditLedgerStartedAt: new Date() },
    });
    if (count !== 1) {
      throw new Error(`사용자 ${user.id}의 가입 지급을 기록하지 못했습니다.`);
    }
  },

  /** 회원 탈퇴. 남은 잔액 전부를 소멸 행으로 남기고 0으로 만든다. 탈퇴 트랜잭션 안에서 부른다. */
  async forfeitOnWithdrawal(tx: Tx, userId: number): Promise<void> {
    const result = await applyChange(tx, {
      userId,
      type: CreditTransactionType.WITHDRAWAL_FORFEIT,
      amount: (balance) => -balance,
      activeOnly: false,
    });
    if (!result.ok) {
      throw new Error(
        `사용자 ${userId}의 탈퇴 소멸을 남기지 못했습니다: ${result.reason}`,
      );
    }
  },

  /**
   * 관리자 조정. 화면은 목표 잔액을 보내고, 서버는 잠근 현재 잔액과의 차액을 남긴다.
   * 그 사이 차감·환불이 끼어도 잠금 뒤의 잔액으로 계산하므로 원장의 차액과 실제 변동이 같다.
   * 화면이 본 잔액(expectedCredits)을 보내면 잠근 잔액과 다를 때 409로 거절한다. 관리자가 의도한 변동(+100)과
   * 실제 변동(+90)이 달라지거나 사용자의 차감·환불을 모르고 덮어쓰지 않게 다시 확인받는다.
   * 목표가 지금 잔액과 같으면 아무것도 남기지 않는다(transaction: null).
   */
  async adjustByAdmin({
    userId,
    adminId,
    targetCredits,
    memo,
    expectedCredits = null,
  }: AdminCreditAdjustment & { userId: number; adminId: number }) {
    return prisma.$transaction(async (tx) => {
      const user = await lockUser(tx, userId);
      if (!user) {
        throw new ApiError("사용자를 찾을 수 없습니다.", 404, "USER_NOT_FOUND");
      }
      // 탈퇴한 계정은 로그인할 수 없어 크레딧을 쓸 사람이 없다. 탈퇴 때 남긴 소멸 기록도 그대로 둔다.
      if (user.deletedAt) {
        throw new ApiError(
          "탈퇴한 계정의 크레딧은 바꿀 수 없습니다.",
          409,
          "USER_WITHDRAWN",
        );
      }
      if (expectedCredits !== null && user.credits !== expectedCredits) {
        throw new ApiError(
          "잔액이 그사이 바뀌었습니다. 새 잔액을 확인하고 다시 저장해주세요.",
          409,
          "CREDIT_BALANCE_CHANGED",
        );
      }

      let transaction: AdminCreditTransaction | null = null;
      const delta = targetCredits - user.credits;
      if (delta !== 0) {
        const result = await applyChange(tx, {
          userId,
          type: CreditTransactionType.ADMIN_ADJUSTMENT,
          amount: delta,
          adminId,
          memo,
          activeOnly: true,
        });
        if (!result.ok) {
          throw new Error(
            `사용자 ${userId}의 크레딧을 조정하지 못했습니다: ${result.reason}`,
          );
        }
        transaction = toAdminDto(
          await tx.creditTransaction.findUniqueOrThrow({
            where: { id: result.transaction.id },
            include: adminTransactionInclude,
          }),
        );
      }

      const updated = await tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: adminUserSelect,
      });
      return { user: updated, transaction };
    });
  },

  /**
   * 내 크레딧 내역(최신순). 관리자 메모와 관리자 정보는 싣지 않는다.
   * 프로필은 아래로 내리며 이어 읽으므로 커서(앞 페이지 마지막 행의 id)로 그보다 앞선 행을 읽는다.
   * 페이지 번호(건너뛸 행 수)로 읽으면 다음 페이지를 받기 전에 새 거래가 들어올 때 앞에서 본 행이 다시 나온다.
   * 같은 계정의 변경은 사용자 행 잠금에서 한 줄로 서므로 id 순서가 잔액이 바뀐 순서다.
   */
  async listForUser(
    userId: number,
    { cursor, limit }: { cursor: number | null; limit: number },
  ): Promise<Omit<CreditTransactionListResponse, "success">> {
    // 한 줄 더 읽어 다음 페이지가 있는지 안다.
    const rows = await prisma.creditTransaction.findMany({
      where: { userId, ...(cursor !== null ? { id: { lt: cursor } } : {}) },
      orderBy: { id: "desc" },
      take: limit + 1,
      include: transactionInclude,
    });
    const page = rows.slice(0, limit);
    return {
      transactions: page.map(toDto),
      nextCursor: rows.length > limit ? page[page.length - 1].id : null,
    };
  },

  /** 관리자 화면의 사용자별 내역과 그 사용자의 대사 결과 */
  async listForAdmin(
    userId: number,
    pagination: { page: number; limit: number },
  ): Promise<Omit<AdminCreditTransactionListResponse, "success">> {
    const [page, [ledger]] = await Promise.all([
      listPage(
        userId,
        pagination,
        (args) =>
          prisma.creditTransaction.findMany({
            ...args,
            include: adminTransactionInclude,
          }),
        toAdminDto,
      ),
      readLedgerStates([userId]),
    ]);
    if (!ledger) {
      throw new ApiError("사용자를 찾을 수 없습니다.", 404, "USER_NOT_FOUND");
    }
    return { ...page, ledger };
  },

  /** 사용자별 원장 상태. userIds를 주면 그 계정만 본다. */
  checkLedgers: readLedgerStates,

  /**
   * 대사: 원장 합계·마지막 행 잔액·행 사이 연결이 현재 잔액과 맞지 않는 계정을 찾는다.
   * 원장을 시작하지 않은 계정(크레딧이 바뀐 적 없는 기존 계정)은 따로 센다.
   */
  async reconcile(userIds?: number[]): Promise<CreditReconciliation> {
    const states = await readLedgerStates(userIds);
    const startedUsers = states.filter((state) => state.started).length;
    return {
      checkedUsers: states.length,
      startedUsers,
      notStartedUsers: states.length - startedUsers,
      mismatches: states.filter((state) => state.issues.length > 0),
    };
  },
};
