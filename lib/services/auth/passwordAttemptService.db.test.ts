import { hash } from "bcryptjs";
import { describe, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser } from "@/test/db/factories";
import {
  passwordAttemptService,
  type AttemptOrigin,
} from "./passwordAttemptService";
import { withdrawalService } from "./withdrawalService";

// 요구: 계정마다 15분 안에 5번 틀리면 잠근다(AGENTS.md "로그인·인증 메일 시도 제한").
const MAX_FAILURES = 5;
const WINDOW_MS = 15 * 60_000;

const PASSWORD = "attempt-pass-1234";
const WRONG = "wrong-password";
const ORIGIN: AttemptOrigin = { ip: "203.0.113.200", userAgent: "vitest" };

type PasswordUser = { id: number; password: string };

/** 비밀번호가 있는 계정. 해시 비용을 낮춰 테스트를 빠르게 한다. */
async function createPasswordUser(): Promise<PasswordUser> {
  const { id } = await createUser();
  const password = await hash(PASSWORD, 4);
  await prisma.user.update({ where: { id }, data: { password } });
  return { id, password };
}

const verify = (user: PasswordUser, plain: string, origin = ORIGIN) =>
  passwordAttemptService.verify(user, plain, origin);

const attemptCount = (userId: number) =>
  prisma.loginAttempt.count({ where: { userId } });

async function failTimes(user: PasswordUser, times: number) {
  for (let i = 0; i < times; i += 1) {
    await expect(verify(user, WRONG)).resolves.toBe(false);
  }
}

const moveAttemptsBack = (userId: number, ms: number) =>
  prisma.loginAttempt.updateMany({
    where: { userId },
    data: { failedAt: new Date(Date.now() - ms) },
  });

const LOCKED = { statusCode: 429, code: "TOO_MANY_ATTEMPTS" };

describe("비밀번호 확인 — 계정 잠금", () => {
  test("맞으면 true, 틀리면 false이고 틀린 시도를 IP·브라우저와 함께 기록한다", async () => {
    const user = await createPasswordUser();

    await expect(verify(user, PASSWORD)).resolves.toBe(true);
    await expect(verify(user, WRONG)).resolves.toBe(false);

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
    await failTimes(user, MAX_FAILURES);

    await expect(verify(user, WRONG)).rejects.toMatchObject(LOCKED);
    expect(await attemptCount(user.id)).toBe(MAX_FAILURES);
  });

  test("잠긴 동안에는 맞는 비밀번호도 429다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES);

    await expect(verify(user, PASSWORD)).rejects.toMatchObject(LOCKED);
    expect(await attemptCount(user.id)).toBe(MAX_FAILURES);
  });

  test("15분 안의 실패는 계속 세고, 15분이 지나면 다시 시도할 수 있으며 지난 기록은 지운다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES);

    await moveAttemptsBack(user.id, WINDOW_MS - 60_000);
    await expect(verify(user, PASSWORD)).rejects.toMatchObject(LOCKED);

    await moveAttemptsBack(user.id, WINDOW_MS + 1_000);
    await expect(verify(user, WRONG)).resolves.toBe(false);
    expect(await attemptCount(user.id)).toBe(1);
    await expect(verify(user, PASSWORD)).resolves.toBe(true);
  });

  test("맞히면 실패 기록을 지우고 처음부터 다시 센다", async () => {
    const user = await createPasswordUser();
    await failTimes(user, MAX_FAILURES - 2);

    await expect(verify(user, PASSWORD)).resolves.toBe(true);
    expect(await attemptCount(user.id)).toBe(0);

    // 지우지 않았다면 3 + 2번째에서 잠긴다.
    await failTimes(user, MAX_FAILURES);
    await expect(verify(user, WRONG)).rejects.toMatchObject(LOCKED);
  });

  test("브라우저 정보가 컬럼보다 길어도 잘라서 기록한다", async () => {
    const user = await createPasswordUser();
    const longAgent = "Mozilla/5.0 ".repeat(30);

    await expect(
      verify(user, WRONG, { ip: null, userAgent: longAgent }),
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

    await expect(verify(user, WRONG)).resolves.toBe(false);
    await expect(verify(user, PASSWORD)).resolves.toBe(false);
    expect(await attemptCount(user.id)).toBe(0);
  });
});

describe("비밀번호 확인 — 동시 요청", () => {
  test("같은 계정에 동시에 10번 틀려도 5번만 기록하고 나머지는 429다", async () => {
    const user = await createPasswordUser();

    const results = await Promise.allSettled(
      Array.from({ length: 10 }, () => verify(user, WRONG)),
    );

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(MAX_FAILURES);
    expect(fulfilled.every((r) => r.value === false)).toBe(true);
    expect(rejected).toHaveLength(10 - MAX_FAILURES);
    for (const r of rejected) expect(r.reason).toMatchObject(LOCKED);
    expect(await attemptCount(user.id)).toBe(MAX_FAILURES);
  });

  // 번호가 이웃한 계정은 실패 기록 인덱스에서 같은 틈을 쓴다. 범위로 지우고 넣으면 서로를 기다리는 데드락이 난다.
  test("여러 계정이 동시에 틀려도 서로 막히지 않는다", async () => {
    const users: PasswordUser[] = [];
    for (let i = 0; i < 6; i += 1) users.push(await createPasswordUser());

    for (let round = 0; round < 4; round += 1) {
      const results = await Promise.allSettled(
        users.map((user) => verify(user, WRONG)),
      );
      expect(results).toEqual(
        users.map(() => ({ status: "fulfilled", value: false })),
      );
    }
  });
});
