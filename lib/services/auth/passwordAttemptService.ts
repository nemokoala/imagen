import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { waitText } from "@/lib/rateLimit/rateLimiter";
import { AUTH_ATTEMPT_LIMITS } from "@/constants/auth.constants";

const RULE = AUTH_ATTEMPT_LIMITS.passwordFailuresPerAccount;

// LoginAttempt.userAgent는 VARCHAR(191)이다. 넘치면 INSERT가 실패해 실패 기록이 남지 않는다.
const USER_AGENT_MAX_LENGTH = 191;

/** 실패 기록에 함께 남기는 요청 정보. 모르면 null이다. */
export type AttemptOrigin = { ip: string | null; userAgent: string | null };

type Attempt = { id: number; failedAt: Date };

/** 창 안의 실패가 max번 이상이면 하나가 창에서 빠지는 시각까지 막는다. 막히지 않았으면 null. */
function lockedUntil(attempts: Attempt[], now: Date): Date | null {
  const recent = attempts
    .map(({ failedAt }) => failedAt.getTime())
    .filter((t) => t > now.getTime() - RULE.windowMs)
    .sort((a, b) => a - b);
  if (recent.length < RULE.max) return null;
  return new Date(recent[recent.length - RULE.max] + RULE.windowMs);
}

const attemptsOf = (db: Prisma.TransactionClient, userId: number) =>
  db.loginAttempt.findMany({
    where: { userId },
    select: { id: true, failedAt: true },
  });

// 기본 키로 지운다. userId 조건으로 지우면 보조 인덱스에 갭 잠금이 걸려, 번호가 이웃한 두 계정이
// 동시에 실패할 때 서로의 INSERT를 기다리는 데드락이 날 수 있다.
async function deleteAttempts(
  tx: Prisma.TransactionClient,
  attempts: Attempt[],
) {
  if (attempts.length === 0) return;
  await tx.loginAttempt.deleteMany({
    where: { id: { in: attempts.map(({ id }) => id) } },
  });
}

const lockedError = (until: Date) =>
  new ApiError(
    `비밀번호를 여러 번 틀려 잠시 막았습니다. ${waitText(until.getTime() - Date.now())} 뒤에 다시 시도해주세요.`,
    429,
    "TOO_MANY_ATTEMPTS",
  );

export const passwordAttemptService = {
  /**
   * 비밀번호를 확인하고 틀리면 실패를 기록한다. 로그인과 탈퇴 확인이 같은 기록(LoginAttempt)을 센다.
   * 맞으면 true, 틀리면 false다. 잠긴 계정이면 맞는 비밀번호여도 429를 던진다.
   */
  async verify(
    user: { id: number; password: string },
    plain: string,
    origin: AttemptOrigin,
  ): Promise<boolean> {
    // 이미 잠겼으면 bcrypt를 돌리지 않는다. 서버 CPU가 약해서 잠긴 계정을 두드리는 요청이 CPU를 쓰지 않게 한다.
    // 잠금 없이 읽으므로 최종 판단은 아래 트랜잭션에서 다시 한다.
    const lockedBefore = lockedUntil(
      await attemptsOf(prisma, user.id),
      new Date(),
    );
    if (lockedBefore) throw lockedError(lockedBefore);

    // bcrypt는 잠금 밖에서 돌린다. 잠금 안에서 돌리면 같은 계정 요청이 한 번에 100ms씩 줄을 서
    // 몰릴 때 트랜잭션 제한 시간을 넘긴다.
    const matches = await compare(plain, user.password);

    return prisma.$transaction(async (tx) => {
      // 사용자 행 잠금이 첫 문장이어야 한다. 잠그기 전에 일반 SELECT를 하면 그때 스냅숏이 정해져,
      // 기다리는 동안 다른 요청이 커밋한 실패 기록을 아래에서 세지 못한다.
      // 자식 행을 먼저 넣으면 FK 검사로 User에 S 잠금이 걸려 동시 요청끼리 데드락이 나므로 User를 먼저 잡는다.
      const owner = await tx.$queryRaw<{ id: number }[]>`
        SELECT id FROM \`User\` WHERE id = ${user.id} AND deletedAt IS NULL FOR UPDATE`;
      // 확인하는 사이 탈퇴가 커밋됐다. 탈퇴가 지운 개인 기록(IP·브라우저)을 다시 만들지 않는다.
      if (owner.length === 0) return false;

      const now = new Date();
      const attempts = await attemptsOf(tx, user.id);
      const until = lockedUntil(attempts, now);
      if (until) throw lockedError(until);

      if (matches) {
        await deleteAttempts(tx, attempts);
        return true;
      }

      // 창이 지난 기록을 지워 행이 계속 쌓이지 않게 한다. 비교 기준과 같은 시계를 쓰려고 failedAt을 직접 넣는다.
      await deleteAttempts(
        tx,
        attempts.filter(
          ({ failedAt }) => failedAt.getTime() <= now.getTime() - RULE.windowMs,
        ),
      );
      await tx.loginAttempt.create({
        data: {
          userId: user.id,
          failedAt: now,
          ipAddress: origin.ip,
          userAgent: origin.userAgent?.slice(0, USER_AGENT_MAX_LENGTH) ?? null,
        },
      });
      // 틀렸다고 여기서 던지면 방금 넣은 실패 기록이 롤백된다. false를 받은 호출부가 커밋 뒤에 던진다.
      return false;
    });
  },
};
