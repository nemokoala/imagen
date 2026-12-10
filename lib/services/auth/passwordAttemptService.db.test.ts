import { compare, hash } from "bcryptjs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser } from "@/test/db/factories";
import {
  passwordAttemptService,
  type AttemptOrigin,
} from "./passwordAttemptService";
import { trustedBrowser, type TrustProof } from "./trustedBrowser";
import { withdrawalService } from "./withdrawalService";

// 잠긴 칸에서 bcrypt를 돌리지 않는지 보려고 compare를 감싼다. 결과는 진짜 compare 그대로다.
vi.mock("bcryptjs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("bcryptjs")>();
  return { ...actual, compare: vi.fn(actual.compare) };
});

// 요구: 계정마다 칸이 둘이고, 칸마다 15분 안에 5번 틀리면 그 칸만 잠근다(docs/auth-attempt-limits.md).
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60_000;

const PASSWORD = "attempt-pass-1234";
const WRONG = "wrong-password";
const ORIGIN: AttemptOrigin = { ip: "203.0.113.200", userAgent: "vitest" };

type PasswordUser = { id: number; password: string };

/** 증거 없는 요청(이메일만 아는 사람과 처음 보는 브라우저)이다. */
const ANONYMOUS = null;
/** 이 계정으로 인증한 증거가 있는 요청이다. */
const trustedFor = (user: { id: number }) =>
  trustedBrowser.proofFromSession(user.id);

/** 비밀번호가 있는 계정. 해시 비용을 낮춰 테스트를 빠르게 한다. */
async function createPasswordUser(): Promise<PasswordUser> {
  const { id } = await createUser();
  const password = await hash(PASSWORD, 4);
  await prisma.user.update({ where: { id }, data: { password } });
  return { id, password };
}

const verify = (
  user: PasswordUser,
  plain: string,
  proof: TrustProof | null,
  origin = ORIGIN,
) => passwordAttemptService.verify(user, plain, origin, proof);

const attemptCount = (userId: number, trusted?: boolean) =>
  prisma.loginAttempt.count({ where: { userId, trusted } });

async function failTimes(
  user: PasswordUser,
  times: number,
  proof: TrustProof | null,
) {
  for (let i = 0; i < times; i += 1) {
    await expect(verify(user, WRONG, proof)).resolves.toBe(false);
  }
}

const moveAttemptsBack = (userId: number, ms: number) =>
  prisma.loginAttempt.updateMany({
    where: { userId },
    data: { failedAt: new Date(Date.now() - ms) },
  });

const LOCKED = { statusCode: 429, code: "TOO_MANY_ATTEMPTS" };

beforeEach(() => {
  vi.mocked(compare).mockClear();
});

describe("비밀번호 확인 — 계정 잠금", () => {
  test("맞으면 true, 틀리면 false이고 틀린 시도를 IP·브라우저와 함께 기록한다", async () => {
    const user = await createPasswordUser();

    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(true);
    await expect(verify(user, WRONG, ANONYMOUS)).resolves.toBe(false);

    const rows = await prisma.loginAttempt.findMany({
      where: { userId: user.id },
    });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      ipAddress: ORIGIN.ip,
      userAgent: ORIGIN.userAgent,
    });
  });

  test("5번 틀리면 6번째는 429이고 기록이 늘지 않는다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, ANONYMOUS);

    await expect(verify(user, WRONG, ANONYMOUS)).rejects.toMatchObject(LOCKED);
    expect(await attemptCount(user.id)).toBe(MAX_FAILURES);
  });

  test("잠긴 동안에는 맞는 비밀번호도 429다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, ANONYMOUS);

    await expect(verify(user, PASSWORD, ANONYMOUS)).rejects.toMatchObject(
      LOCKED,
    );
    expect(await attemptCount(user.id)).toBe(MAX_FAILURES);
  });

  test("15분 안의 실패는 계속 세고, 15분이 지나면 다시 시도할 수 있으며 지난 기록은 지운다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, ANONYMOUS);

    await moveAttemptsBack(user.id, WINDOW_MS - 60_000);
    await expect(verify(user, PASSWORD, ANONYMOUS)).rejects.toMatchObject(
      LOCKED,
    );

    await moveAttemptsBack(user.id, WINDOW_MS + 1_000);
    await expect(verify(user, WRONG, ANONYMOUS)).resolves.toBe(false);
    expect(await attemptCount(user.id)).toBe(1);
    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(true);
  });

  test("맞히면 실패 기록을 지우고 처음부터 다시 센다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES - 2, ANONYMOUS);

    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(true);
    expect(await attemptCount(user.id)).toBe(0);

    // 지우지 않았다면 3 + 2번째에서 잠긴다.
    await failTimes(user, MAX_FAILURES, ANONYMOUS);
    await expect(verify(user, WRONG, ANONYMOUS)).rejects.toMatchObject(LOCKED);
  });

  test("브라우저 정보가 컬럼보다 길어도 잘라서 기록한다", async () => {
    const user = await createPasswordUser();
    const longAgent = "Mozilla/5.0 ".repeat(30);

    await expect(
      verify(user, WRONG, ANONYMOUS, { ip: null, userAgent: longAgent }),
    ).resolves.toBe(false);

    const [row] = await prisma.loginAttempt.findMany({
      where: { userId: user.id },
    });
    expect(row.ipAddress).toBeNull();
    expect(row.userAgent).toBe(longAgent.slice(0, 191));
  });

  // 로그인이 사용자를 찾은 뒤 탈퇴가 커밋되면, 탈퇴가 지운 개인 기록을 다시 만들지 않는다.
  test("확인하는 사이 탈퇴한 계정에는 실패를 기록하지 않고 false다", async () => {
    const user = await createPasswordUser();
    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    await expect(verify(user, WRONG, ANONYMOUS)).resolves.toBe(false);
    await expect(verify(user, WRONG, trustedFor(user))).resolves.toBe(false);
    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(false);
    expect(await attemptCount(user.id)).toBe(0);
  });
});

// 요구: 이메일만 아는 사람은 익명 칸에만 쓸 수 있어, 증거가 있는 요청(신뢰 칸)을 막지 못한다.
// 대신 그 사람의 예산도 늘지 않는다. 신뢰 칸의 성공이 익명 칸 실패를 지우지 않는다.
describe("비밀번호 확인 — 두 칸", () => {
  test("익명 칸이 잠겨도 신뢰 칸은 맞는 비밀번호로 통과한다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, ANONYMOUS);
    await expect(verify(user, PASSWORD, ANONYMOUS)).rejects.toMatchObject(
      LOCKED,
    );

    await expect(verify(user, PASSWORD, trustedFor(user))).resolves.toBe(true);
  });

  test("신뢰 칸도 5번 틀리면 잠기고, 그 잠금은 익명 칸을 막지 않는다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, trustedFor(user));

    await expect(
      verify(user, PASSWORD, trustedFor(user)),
    ).rejects.toMatchObject(LOCKED);
    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(true);
  });

  test("신뢰 칸에서 맞혀도 익명 칸 실패는 지우지 않는다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES - 1, ANONYMOUS);

    await expect(verify(user, PASSWORD, trustedFor(user))).resolves.toBe(true);

    // 지웠다면 익명 칸에 5번이 새로 생긴다. 지우지 않았으므로 한 번 더 틀리면 잠긴다.
    await failTimes(user, 1, ANONYMOUS);
    await expect(verify(user, WRONG, ANONYMOUS)).rejects.toMatchObject(LOCKED);
  });

  test("익명 칸에서 맞히면 익명 칸 실패만 지운다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES - 1, trustedFor(user));
    await failTimes(user, MAX_FAILURES - 1, ANONYMOUS);

    await expect(verify(user, PASSWORD, ANONYMOUS)).resolves.toBe(true);
    expect(await attemptCount(user.id, false)).toBe(0);

    await failTimes(user, 1, trustedFor(user));
    await expect(verify(user, WRONG, trustedFor(user))).rejects.toMatchObject(
      LOCKED,
    );
  });

  test.each(["익명 칸", "신뢰 칸"] as const)(
    "%s이 잠기면 그 칸의 요청은 bcrypt를 돌리지 않고, 다른 칸의 요청은 돌린다",
    async (lockedLane) => {
      const user = await createPasswordUser();
      const [locked, other] =
        lockedLane === "익명 칸"
          ? [ANONYMOUS, trustedFor(user)]
          : [trustedFor(user), ANONYMOUS];
      await failTimes(user, MAX_FAILURES, locked);
      vi.mocked(compare).mockClear();

      await expect(verify(user, PASSWORD, locked)).rejects.toMatchObject(
        LOCKED,
      );
      expect(compare).not.toHaveBeenCalled();

      await expect(verify(user, PASSWORD, other)).resolves.toBe(true);
      expect(compare).toHaveBeenCalledOnce();
    },
  );

  test("다른 계정의 증거를 들고 오면 익명 칸으로 센다", async () => {
    const user = await createPasswordUser();
    const someoneElse = await createUser();
    await failTimes(user, MAX_FAILURES, trustedFor(someoneElse));

    await expect(
      verify(user, PASSWORD, trustedFor(someoneElse)),
    ).rejects.toMatchObject(LOCKED);
    await expect(verify(user, PASSWORD, ANONYMOUS)).rejects.toMatchObject(
      LOCKED,
    );
    await expect(verify(user, PASSWORD, trustedFor(user))).resolves.toBe(true);
  });

  // 마이그레이션은 기존 행을 기본값 false로 채운다. 누가 틀렸는지 모르는 기록이라 익명 칸이 맞다.
  test("칸을 정하기 전에 쌓인 기록(trusted 없이 넣은 행)은 익명 칸으로 센다", async () => {
    const user = await createPasswordUser();
    const now = new Date();
    for (let i = 0; i < MAX_FAILURES; i += 1) {
      await prisma.$executeRaw`
        INSERT INTO \`LoginAttempt\` (userId, failedAt, createdAt, updatedAt)
        VALUES (${user.id}, ${now}, ${now}, ${now})`;
    }

    await expect(verify(user, PASSWORD, ANONYMOUS)).rejects.toMatchObject(
      LOCKED,
    );
    await expect(verify(user, PASSWORD, trustedFor(user))).resolves.toBe(true);
  });

  test("실패를 남길 때 창이 지난 기록은 두 칸 모두 지워 계정마다 행이 10개를 넘지 않는다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES, ANONYMOUS);
    await failTimes(user, MAX_FAILURES, trustedFor(user));
    expect(await attemptCount(user.id)).toBe(2 * MAX_FAILURES);

    await moveAttemptsBack(user.id, WINDOW_MS + 1_000);
    await expect(verify(user, WRONG, ANONYMOUS)).resolves.toBe(false);

    expect(await attemptCount(user.id)).toBe(1);
  });
});

describe("비밀번호 확인 — 동시 요청", () => {
  test("두 칸에 동시에 10번씩 틀려도 칸마다 5번만 기록하고 나머지는 429다", async () => {
    const user = await createPasswordUser();
    const lanes = [ANONYMOUS, trustedFor(user)];

    const results = await Promise.allSettled(
      lanes.flatMap((proof) =>
        Array.from({ length: 10 }, () => verify(user, WRONG, proof)),
      ),
    );

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(2 * MAX_FAILURES);
    expect(fulfilled.every((r) => r.value === false)).toBe(true);
    expect(rejected).toHaveLength(20 - 2 * MAX_FAILURES);
    for (const r of rejected) expect(r.reason).toMatchObject(LOCKED);
    expect(await attemptCount(user.id, false)).toBe(MAX_FAILURES);
    expect(await attemptCount(user.id, true)).toBe(MAX_FAILURES);
  });

  // 번호가 이웃한 계정은 실패 기록 인덱스에서 같은 틈을 쓴다. 범위로 지우고 넣으면 서로를 기다리는 데드락이 난다.
  test("여러 계정이 동시에 틀려도 서로 막히지 않는다", async () => {
    const users: PasswordUser[] = [];
    for (let i = 0; i < 6; i += 1) users.push(await createPasswordUser());

    for (let round = 0; round < 4; round += 1) {
      const results = await Promise.allSettled(
        users.map((user) => verify(user, WRONG, ANONYMOUS)),
      );
      expect(results).toEqual(
        users.map(() => ({ status: "fulfilled", value: false })),
      );
    }
  });
});
