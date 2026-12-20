import { beforeEach, describe, expect, test, vi } from "vitest";
import { CreditTransactionType, ImageJobStatus } from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import { attendanceService } from "@/lib/services/attendance/attendanceService";
import { withdrawalService } from "@/lib/services/auth/withdrawalService";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import { imageJobService } from "@/lib/services/image/jobs/imageJobService";
import {
  createJobRow,
  createUser,
  creditsOf,
  resetImageJobState,
} from "@/test/db/factories";
import { creditService } from "./creditService";

// 접수가 실제 AI 서버(ComfyUI)에 닿지 않게 헬스체크 모듈을 통째로 바꾼다.
vi.mock("@/lib/services/image/jobs/localHealth", () => ({
  checkLocalModelHealth: vi.fn(async () => true),
  getCachedLocalModelHealth: vi.fn(() => undefined),
  markLocalModelUnavailable: vi.fn(),
}));

const COST = DEFAULT_CREDIT_SETTINGS.zImage;
const CLOUD_COST = DEFAULT_CREDIT_SETTINGS.dallE3;
const { OPENING_BALANCE, GENERATION_CHARGE, GENERATION_REFUND } =
  CreditTransactionType;

const enqueue = (userId: number) =>
  imageJobService.enqueue({
    userId,
    model: Model.Z_IMAGE,
    prompt: "바다 위 등대",
    ratio: ImageRatio.RATIO_1_1,
    categorySlugs: [],
  });

/** 사용자의 원장 행(오래된 순) */
const ledgerOf = (userId: number) =>
  prisma.creditTransaction.findMany({
    where: { userId },
    orderBy: { id: "asc" },
  });

/** [종류, 변동량, 변동 뒤 잔액]만 뽑아 비교하기 쉽게 한다. */
const ledgerRows = async (userId: number) =>
  (await ledgerOf(userId)).map((row) => [
    row.type,
    row.amount,
    row.balanceAfter,
  ]);

/** 대사가 이 계정에서 어긋남을 찾지 못하는지 */
async function expectReconciled(userId: number) {
  const [state] = await creditService.checkLedgers([userId]);
  expect(state.issues).toEqual([]);
  return state;
}

const rejectedCodes = (results: PromiseSettledResult<unknown>[]) =>
  results
    .filter((result) => result.status === "rejected")
    .map((result) => (result.reason as { code?: string }).code);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function createAdmin() {
  const admin = await createUser(0);
  return prisma.user.update({
    where: { id: admin.id },
    data: { role: "admin" },
  });
}

beforeEach(async () => {
  await resetImageJobState();
});

describe("생성 요청의 차감과 환불", () => {
  test("접수하면 차감 행 하나, 취소하면 환불 행 하나를 남기고 잔액과 맞는다", async () => {
    const user = await createUser(100);

    const job = await enqueue(user.id);
    expect(await creditsOf(user.id)).toBe(100 - COST);

    await imageJobService.cancel(user.id, job.id);

    expect(await creditsOf(user.id)).toBe(100);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_CHARGE, -COST, 100 - COST],
      [GENERATION_REFUND, COST, 100],
    ]);
    const rows = await ledgerOf(user.id);
    expect(rows[1].imageJobId).toBe(job.id);
    expect(rows[2].imageJobId).toBe(job.id);
    await expectReconciled(user.id);
  });

  test("클라우드 모델 접수와 실패 환불도 원장에 남는다", async () => {
    const user = await createUser(100);

    const { job } = await imageJobService.startCloudJob({
      userId: user.id,
      model: Model.DALL_E_3,
      prompt: "바다 위 등대",
      ratio: ImageRatio.RATIO_1_1,
      categorySlugs: [],
    });
    await imageJobService.failRunning(job, "공급자 오류");

    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_CHARGE, -CLOUD_COST, 100 - CLOUD_COST],
      [GENERATION_REFUND, CLOUD_COST, 100],
    ]);
    await expectReconciled(user.id);
  });

  test("실패 처리를 두 번 불러도 환불 행과 잔액 증가는 한 번이다", async () => {
    const user = await createUser(100);
    const dto = await enqueue(user.id);
    const running = await imageJobService.claimNext([Model.Z_IMAGE]);
    expect(running?.id).toBe(dto.id);

    await imageJobService.failRunning(running!, "실패");
    await imageJobService.failRunning(running!, "실패");

    expect(await creditsOf(user.id)).toBe(100);
    const refunds = (await ledgerOf(user.id)).filter(
      (row) => row.type === GENERATION_REFUND,
    );
    expect(refunds).toHaveLength(1);
  });

  test("환불을 직접 두 번 불러도 유니크 제약으로 한 줄만 남고 두 번째는 false다", async () => {
    // 작업 상태 조건(closeWithRefund)을 거치지 않는 경로. 원장의 (작업, 종류) 유니크만으로 막는지 본다.
    const user = await createUser(100);
    const job = await createJobRow({ userId: user.id, creditCost: 7 });

    const refund = () =>
      prisma.$transaction((tx) => creditService.refundJob(tx, job));
    expect(await refund()).toBe(true);
    expect(await refund()).toBe(false);

    expect(await creditsOf(user.id)).toBe(107);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_REFUND, 7, 107],
    ]);
  });

  test("같은 작업의 환불이 동시에 들어와도 한 번만 돌려준다", async () => {
    const user = await createUser(100);
    const job = await createJobRow({ userId: user.id, creditCost: 7 });

    const results = await Promise.all([
      prisma.$transaction((tx) => creditService.refundJob(tx, job)),
      prisma.$transaction((tx) => creditService.refundJob(tx, job)),
    ]);

    expect(results.sort()).toEqual([false, true]);
    expect(await creditsOf(user.id)).toBe(107);
    await expectReconciled(user.id);
  });

  test("차감 자체도 잔액보다 큰 비용이나 탈퇴한 계정이면 아무것도 바꾸지 않고 false다", async () => {
    // 접수(createJob)는 잠근 잔액으로 먼저 거르므로, chargeJob의 확인은 직접 불러 본다.
    const user = await createUser(5);
    const job = await createJobRow({ userId: user.id, creditCost: 6 });
    const charge = () =>
      prisma.$transaction((tx) => creditService.chargeJob(tx, job));

    expect(await charge()).toBe(false);
    await prisma.user.update({
      where: { id: user.id },
      data: { credits: 100, deletedAt: new Date() },
    });
    expect(await charge()).toBe(false);

    expect(await creditsOf(user.id)).toBe(100);
    expect(await ledgerOf(user.id)).toEqual([]);
  });

  test("잔액이 모자라면 차감 행도 작업 행도 남기지 않는다", async () => {
    const user = await createUser(COST - 1);

    await expect(enqueue(user.id)).rejects.toMatchObject({
      code: "INSUFFICIENT_CREDITS",
    });

    expect(await creditsOf(user.id)).toBe(COST - 1);
    expect(await ledgerOf(user.id)).toEqual([]);
    expect(await prisma.imageJob.count({ where: { userId: user.id } })).toBe(0);
  });

  test("동시에 접수해도 잔액이 음수가 되지 않고 원장 합계가 잔액과 같다", async () => {
    const user = await createUser(COST * 3 + 5);

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => enqueue(user.id)),
    );

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    expect(rejectedCodes(results)).toEqual([
      "INSUFFICIENT_CREDITS",
      "INSUFFICIENT_CREDITS",
    ]);
    expect(await creditsOf(user.id)).toBe(5);
    // 기초 잔액은 한 줄뿐이다(동시에 처음 바뀌어도 잠근 사용자 행의 시작 표시로 가른다).
    const rows = await ledgerOf(user.id);
    expect(rows.filter((row) => row.type === OPENING_BALANCE)).toHaveLength(1);
    expect(rows.filter((row) => row.type === GENERATION_CHARGE)).toHaveLength(
      3,
    );
    const state = await expectReconciled(user.id);
    expect(state.ledgerSum).toBe(5);
  });

  test("비용이 0인 모델은 0 크레딧 차감 행을 남긴다", async () => {
    await creditSettingsService.updateCreditSettings({ zImage: 0 });
    const user = await createUser(0);

    await enqueue(user.id);

    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 0, 0],
      [GENERATION_CHARGE, 0, 0],
    ]);
  });
});

describe("배포 틈", () => {
  test("옛 코드가 차감한 작업을 새 코드가 환불하면 차감 행 없이 환불 행만 남고 대사가 맞는다", async () => {
    // 옛 코드: 원장 없이 차감하고 작업을 만든다(마이그레이션 뒤, 새 코드가 뜨기 전).
    const user = await createUser(100);
    const job = await createJobRow({
      userId: user.id,
      status: ImageJobStatus.RUNNING,
      attempts: 1,
      creditCost: COST,
    });
    await prisma.user.update({
      where: { id: user.id },
      data: { credits: 100 - COST },
    });

    // 새 코드: 재시작 복구가 실패로 끝내고 환불한다.
    await imageJobService.failRunning(
      job,
      "서버가 재시작돼 생성이 중단됐습니다.",
    );

    expect(await creditsOf(user.id)).toBe(100);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100 - COST, 100 - COST],
      [GENERATION_REFUND, COST, 100],
    ]);
    await expectReconciled(user.id);
  });

  test("기초 잔액은 첫 변경 직전 잔액이라 그 전에 옛 코드가 바꾼 값까지 담는다", async () => {
    const user = await createUser(100);
    // 옛 코드가 원장 없이 두 번 바꿨다.
    await prisma.user.update({
      where: { id: user.id },
      data: { credits: 60 },
    });

    await enqueue(user.id);

    expect((await ledgerOf(user.id))[0]).toMatchObject({
      type: OPENING_BALANCE,
      amount: 60,
      balanceAfter: 60,
    });
    await expectReconciled(user.id);
  });

  test("원장을 시작한 뒤에는 기초 잔액을 다시 남기지 않는다", async () => {
    const user = await createUser(100);

    await enqueue(user.id);
    await enqueue(user.id);

    const openings = (await ledgerOf(user.id)).filter(
      (row) => row.type === OPENING_BALANCE,
    );
    expect(openings).toHaveLength(1);
    const after = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });
    expect(after.creditLedgerStartedAt).not.toBeNull();
  });
});

describe("관리자 조정", () => {
  test("목표 잔액과의 차액·관리자·메모를 남긴다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    const { user: updated, transaction } = await creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 250,
      memo: "이벤트 보상",
    });

    expect(updated.credits).toBe(250);
    expect(transaction).toMatchObject({
      type: "ADMIN_ADJUSTMENT",
      amount: 150,
      balanceAfter: 250,
      memo: "이벤트 보상",
      admin: { id: admin.id, nickname: admin.nickname },
    });
    await expectReconciled(user.id);
  });

  test("목표가 지금 잔액과 같으면 아무 행도 남기지 않는다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    const { transaction } = await creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 100,
      memo: null,
    });

    expect(transaction).toBeNull();
    expect(await ledgerOf(user.id)).toEqual([]);
  });

  test("다른 요청의 차감이 끝나기를 기다린 뒤 그 결과에서 차액을 계산한다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    // 다른 요청의 접수: 사용자 행을 잠그고 차감한 채 커밋을 미룬다.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    let charged!: () => void;
    const chargedNow = new Promise<void>((resolve) => (charged = resolve));
    const charge = prisma.$transaction(
      async (tx) => {
        await creditService.lockUser(tx, user.id);
        const job = await tx.imageJob.create({
          data: {
            userId: user.id,
            model: Model.Z_IMAGE,
            prompt: "바다 위 등대",
            ratio: ImageRatio.RATIO_1_1,
            creditCost: 30,
            expiresAt: new Date(Date.now() + 60 * 60_000),
          },
        });
        expect(await creditService.chargeJob(tx, job)).toBe(true);
        charged();
        await gate;
      },
      { timeout: 15_000 },
    );
    await chargedNow;

    const adjust = creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 500,
      memo: null,
    });
    // 조정이 잠금을 기다리는 동안(차감 전 잔액 100을 읽으면 틀린다) 차감을 커밋한다.
    await sleep(300);
    release();
    await charge;
    const { transaction } = await adjust;

    expect(transaction).toMatchObject({ amount: 500 - 70, balanceAfter: 500 });
    expect(await creditsOf(user.id)).toBe(500);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_CHARGE, -30, 70],
      ["ADMIN_ADJUSTMENT", 430, 500],
    ]);
    await expectReconciled(user.id);
  });

  test("화면이 본 잔액을 보내면, 지금 잔액과 다를 때 409로 거절하고 아무것도 바꾸지 않는다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    await expect(
      creditService.adjustByAdmin({
        userId: user.id,
        adminId: admin.id,
        targetCredits: 200,
        memo: "이벤트 보상",
        expectedCredits: 90,
      }),
    ).rejects.toMatchObject({
      statusCode: 409,
      code: "CREDIT_BALANCE_CHANGED",
    });
    expect(await creditsOf(user.id)).toBe(100);
    expect(await ledgerOf(user.id)).toEqual([]);

    const { transaction } = await creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 200,
      memo: "이벤트 보상",
      expectedCredits: 100,
    });
    expect(transaction).toMatchObject({ amount: 100, balanceAfter: 200 });
  });

  test("화면이 본 뒤 다른 요청의 차감이 커밋되면 조정은 그 차감을 덮어쓰지 않고 409다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    // 관리자는 잔액 100을 보고 목표 500을 입력했다. 그사이 다른 요청이 30을 차감한다.
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    let charged!: () => void;
    const chargedNow = new Promise<void>((resolve) => (charged = resolve));
    const charge = prisma.$transaction(
      async (tx) => {
        await creditService.lockUser(tx, user.id);
        const job = await tx.imageJob.create({
          data: {
            userId: user.id,
            model: Model.Z_IMAGE,
            prompt: "바다 위 등대",
            ratio: ImageRatio.RATIO_1_1,
            creditCost: 30,
            expiresAt: new Date(Date.now() + 60 * 60_000),
          },
        });
        expect(await creditService.chargeJob(tx, job)).toBe(true);
        charged();
        await gate;
      },
      { timeout: 15_000 },
    );
    await chargedNow;

    const adjust = creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 500,
      memo: null,
      expectedCredits: 100,
    });
    await sleep(300);
    release();
    await charge;

    await expect(adjust).rejects.toMatchObject({
      statusCode: 409,
      code: "CREDIT_BALANCE_CHANGED",
    });
    expect(await creditsOf(user.id)).toBe(70);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_CHARGE, -30, 70],
    ]);
  });

  test("조정과 차감이 동시에 여러 번 섞여도 원장이 이어지고 합계가 잔액과 같다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);

    await Promise.allSettled([
      enqueue(user.id),
      creditService.adjustByAdmin({
        userId: user.id,
        adminId: admin.id,
        targetCredits: 300,
        memo: null,
      }),
      enqueue(user.id),
      creditService.adjustByAdmin({
        userId: user.id,
        adminId: admin.id,
        targetCredits: 40,
        memo: null,
      }),
      enqueue(user.id),
    ]);

    const rows = await ledgerOf(user.id);
    // 관리자 행의 변동 뒤 잔액은 늘 목표 잔액이다.
    for (const row of rows.filter((r) => r.type === "ADMIN_ADJUSTMENT")) {
      expect([300, 40]).toContain(row.balanceAfter);
    }
    await expectReconciled(user.id);
  });

  test("탈퇴한 계정은 409, 없는 계정은 404다", async () => {
    const admin = await createAdmin();
    const withdrawn = await createUser(0);
    await prisma.user.update({
      where: { id: withdrawn.id },
      data: { deletedAt: new Date() },
    });

    await expect(
      creditService.adjustByAdmin({
        userId: withdrawn.id,
        adminId: admin.id,
        targetCredits: 10,
        memo: null,
      }),
    ).rejects.toMatchObject({ statusCode: 409, code: "USER_WITHDRAWN" });
    await expect(
      creditService.adjustByAdmin({
        userId: 2_000_000_000,
        adminId: admin.id,
        targetCredits: 10,
        memo: null,
      }),
    ).rejects.toMatchObject({ statusCode: 404, code: "USER_NOT_FOUND" });
    expect(await ledgerOf(withdrawn.id)).toEqual([]);
  });
});

describe("출석 보상", () => {
  test("출석 기록을 가리키는 보상 행을 남기고, 동시에 두 번 눌러도 한 줄이다", async () => {
    await attendanceService.updateSettings({
      enabled: true,
      rewardPerDay: 10,
      weeklyBonus: 0,
    });
    const user = await createUser(5);
    const now = new Date("2026-12-07T01:00:00.000Z");

    await Promise.all([
      attendanceService.checkIn(user.id, now),
      attendanceService.checkIn(user.id, now),
    ]);

    const checkIn = await prisma.attendanceCheckIn.findFirstOrThrow({
      where: { userId: user.id },
    });
    const rows = await ledgerOf(user.id);
    expect(rows.map((row) => [row.type, row.amount, row.balanceAfter])).toEqual(
      [
        [OPENING_BALANCE, 5, 5],
        ["ATTENDANCE_REWARD", 10, 15],
      ],
    );
    expect(rows[1].attendanceCheckInId).toBe(checkIn.id);
    await expectReconciled(user.id);
    await attendanceService.updateSettings({ enabled: false });
  });

  test("한 출석 기록에 보상 행을 두 번 남길 수 없다", async () => {
    const user = await createUser(0);
    const checkIn = await prisma.attendanceCheckIn.create({
      data: { userId: user.id, dateKey: "2026-12-08", reward: 10 },
    });

    await prisma.$transaction((tx) =>
      creditService.grantAttendanceReward(tx, checkIn),
    );
    await expect(
      prisma.$transaction((tx) =>
        creditService.grantAttendanceReward(tx, checkIn),
      ),
    ).rejects.toThrow();

    expect(await creditsOf(user.id)).toBe(10);
  });
});

describe("회원 탈퇴", () => {
  test("대기 작업은 환불 행을 남긴 뒤 남은 잔액 전부를 소멸 행으로 남기고 원장은 지우지 않는다", async () => {
    const user = await createUser(100);
    const job = await enqueue(user.id);

    await withdrawalService.withdraw(user.id, {});

    expect(await creditsOf(user.id)).toBe(0);
    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 100, 100],
      [GENERATION_CHARGE, -COST, 100 - COST],
      [GENERATION_REFUND, COST, 100],
      ["WITHDRAWAL_FORFEIT", -100, 0],
    ]);
    const refund = (await ledgerOf(user.id))[2];
    expect(refund.imageJobId).toBe(job.id);
    await expectReconciled(user.id);
  });

  test("잔액이 0이어도 소멸 행(0)을 남겨 탈퇴 시점을 기록한다", async () => {
    const user = await createUser(0);

    await withdrawalService.withdraw(user.id, {});

    expect(await ledgerRows(user.id)).toEqual([
      [OPENING_BALANCE, 0, 0],
      ["WITHDRAWAL_FORFEIT", 0, 0],
    ]);
  });
});

describe("대사", () => {
  test("원장을 시작하지 않은 계정은 어긋남이 아니다", async () => {
    const user = await createUser(100);

    const result = await creditService.reconcile([user.id]);

    expect(result).toMatchObject({
      checkedUsers: 1,
      startedUsers: 0,
      notStartedUsers: 1,
      mismatches: [],
    });
  });

  test("원장 밖에서 잔액을 바꾸면 합계·마지막 잔액이 어긋난 계정으로 찾는다", async () => {
    const user = await createUser(100);
    await enqueue(user.id);
    await prisma.user.update({
      where: { id: user.id },
      data: { credits: 999 },
    });

    const result = await creditService.reconcile([user.id]);

    expect(result.mismatches).toHaveLength(1);
    expect(result.mismatches[0]).toMatchObject({
      userId: user.id,
      credits: 999,
      ledgerSum: 100 - COST,
      lastBalanceAfter: 100 - COST,
      issues: ["SUM_MISMATCH", "LAST_BALANCE_MISMATCH"],
    });
  });

  test("행 사이 잔액이 이어지지 않으면 찾는다", async () => {
    const user = await createUser(100);
    await enqueue(user.id);
    await enqueue(user.id);
    // 가운데 행의 변동 뒤 잔액만 틀리게 고친다(합계와 마지막 잔액은 그대로).
    const [, middle] = await ledgerOf(user.id);
    await prisma.creditTransaction.update({
      where: { id: middle.id },
      data: { balanceAfter: middle.balanceAfter + 1 },
    });

    const [state] = await creditService.checkLedgers([user.id]);

    expect(state.issues).toEqual(["BROKEN_CHAIN"]);
    expect(state.brokenLinks).toBe(2);
  });

  test("시작 표시와 행이 맞지 않으면 찾는다", async () => {
    const started = await createUser(10);
    await prisma.user.update({
      where: { id: started.id },
      data: { creditLedgerStartedAt: new Date() },
    });
    const rowsOnly = await createUser(10);
    await prisma.creditTransaction.create({
      data: {
        userId: rowsOnly.id,
        type: OPENING_BALANCE,
        amount: 10,
        balanceAfter: 10,
      },
    });

    const result = await creditService.reconcile([started.id, rowsOnly.id]);

    expect(result.mismatches.map((m) => [m.userId, m.issues])).toEqual([
      [started.id, ["STARTED_WITHOUT_ROWS"]],
      [rowsOnly.id, ["ROWS_WITHOUT_START"]],
    ]);
  });
});

describe("내역 조회", () => {
  test("최신순으로 페이지를 나눠 주고, 내 내역에는 관리자 메모가 없다", async () => {
    const admin = await createAdmin();
    const user = await createUser(100);
    const job = await enqueue(user.id);
    await creditService.adjustByAdmin({
      userId: user.id,
      adminId: admin.id,
      targetCredits: 200,
      memo: "내부 메모",
    });

    const first = await creditService.listForUser(user.id, {
      cursor: null,
      limit: 2,
    });
    expect(first.nextCursor).toBe(first.transactions[1].id);
    expect(first.transactions.map((t) => t.type)).toEqual([
      "ADMIN_ADJUSTMENT",
      "GENERATION_CHARGE",
    ]);
    expect(first.transactions[1].job).toMatchObject({
      id: job.id,
      kind: "GENERATE",
      model: Model.Z_IMAGE,
      status: "PENDING",
      imageId: null,
    });
    expect(first.transactions[0]).not.toHaveProperty("memo");
    expect(first.transactions[0]).not.toHaveProperty("admin");

    const second = await creditService.listForUser(user.id, {
      cursor: first.nextCursor,
      limit: 2,
    });
    expect(second.nextCursor).toBeNull();
    expect(second.transactions.map((t) => t.type)).toEqual(["OPENING_BALANCE"]);

    const adminView = await creditService.listForAdmin(user.id, {
      page: 1,
      limit: 20,
    });
    expect(adminView.transactions[0]).toMatchObject({
      memo: "내부 메모",
      admin: { id: admin.id },
    });
    expect(adminView.ledger).toMatchObject({ credits: 200, issues: [] });
  });

  test("다음 페이지를 받는 사이 새 거래가 들어와도 앞에서 본 거래가 다시 나오지 않는다", async () => {
    const user = await createUser(100);
    await enqueue(user.id);
    await enqueue(user.id);
    const before = (await ledgerOf(user.id)).map((row) => row.id).reverse();

    const first = await creditService.listForUser(user.id, {
      cursor: null,
      limit: 2,
    });
    await enqueue(user.id);
    const second = await creditService.listForUser(user.id, {
      cursor: first.nextCursor,
      limit: 2,
    });

    // 첫 페이지 뒤의 행만 이어서, 한 번씩, 최신순으로 받는다. 새로 들어온 행은 다시 열 때 보인다.
    expect(
      [...first.transactions, ...second.transactions].map((t) => t.id),
    ).toEqual(before);
  });

  test("다른 사람의 내역은 섞이지 않는다", async () => {
    const [a, b] = await Promise.all([createUser(100), createUser(100)]);
    await enqueue(a.id);

    const list = await creditService.listForUser(b.id, {
      cursor: null,
      limit: 20,
    });

    expect(list.transactions).toEqual([]);
    expect(list.nextCursor).toBeNull();
  });
});
