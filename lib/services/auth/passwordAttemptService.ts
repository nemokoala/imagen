import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { waitText } from "@/lib/rateLimit/rateLimiter";
import type { TrustProof } from "@/lib/services/auth/trustedBrowser";
import { AUTH_ATTEMPT_LIMITS } from "@/constants/auth.constants";

const RULE = AUTH_ATTEMPT_LIMITS.passwordFailuresPerLane;

// LoginAttempt.userAgent는 VARCHAR(191)이다. 넘치면 INSERT가 실패해 실패 기록이 남지 않는다.
const USER_AGENT_MAX_LENGTH = 191;

/** 실패 기록에 함께 남기는 요청 정보. 모르면 null이다. */
export type AttemptOrigin = { ip: string | null; userAgent: string | null };

type Attempt = { id: number; failedAt: Date; trusted: boolean };

/**
 * 이 요청이 실패를 세는 칸. 증거가 이 계정의 것이면 신뢰 칸(true), 증거가 없거나 다른 계정 것이면 익명 칸(false)이다.
 * 증거와 계정을 맞춰 보는 곳은 여기 하나다.
 */
const isTrustedLane = (proof: TrustProof | null, userId: number) =>
  proof?.userIds.includes(userId) ?? false;

const inLane = (attempts: Attempt[], trusted: boolean) =>
  attempts.filter((attempt) => attempt.trusted === trusted);

/** 창 안의 실패가 max번 이상이면 하나가 창에서 빠지는 시각까지 막는다. 막히지 않았으면 null. */
function lockedUntil(attempts: Attempt[], now: Date): Date | null {
  const recent = attempts
    .map(({ failedAt }) => failedAt.getTime())
    .filter((t) => t > now.getTime() - RULE.windowMs)
    .sort((a, b) => a - b);
  if (recent.length < RULE.max) return null;
  return new Date(recent[recent.length - RULE.max] + RULE.windowMs);
}

// 두 칸을 함께 읽고 앱에서 나눈다. 칸마다 살아 있는 행이 5개라 계정마다 10개를 넘지 않는다.
const attemptsOf = (db: Prisma.TransactionClient, userId: number) =>
  db.loginAttempt.findMany({
    where: { userId },
    select: { id: true, failedAt: true, trusted: true },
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

// 익명 칸 잠금은 다른 사람이 틀린 것일 수 있다. 로그인했던 브라우저에서는 된다고 알려 준다.
// 탈퇴 확인은 늘 신뢰 칸이라 익명 칸 문구는 로그인에서만 보인다.
const lockedError = (until: Date, trusted: boolean) => {
  const wait = waitText(until.getTime() - Date.now());
  return new ApiError(
    trusted
      ? `비밀번호를 여러 번 틀려 잠시 막았습니다. ${wait} 뒤에 다시 시도해주세요.`
      : `비밀번호를 여러 번 틀린 기록이 있어 이 브라우저에서는 ${wait} 동안 로그인을 막았습니다. 전에 로그인했던 브라우저에서는 로그인할 수 있습니다.`,
    429,
    "TOO_MANY_ATTEMPTS",
  );
};

export const passwordAttemptService = {
  /**
   * 비밀번호를 확인하고 틀리면 이 요청의 칸에 실패를 기록한다. 맞으면 true, 틀리면 false다.
   * 이 요청의 칸이 잠겼으면 맞는 비밀번호여도 429를 던진다. 다른 칸의 잠금은 이 요청을 막지 않는다.
   * proof는 이 계정으로 인증한 증거다(trustedBrowser가 만든다). 없으면 null을 넘긴다.
   */
  async verify(
    user: { id: number; password: string },
    plain: string,
    origin: AttemptOrigin,
    proof: TrustProof | null,
  ): Promise<boolean> {
    const trusted = isTrustedLane(proof, user.id);

    // 이 칸이 이미 잠겼으면 bcrypt를 돌리지 않는다. 서버 CPU가 약해서 잠긴 칸을 두드리는 요청이 CPU를 쓰지 않게 한다.
    // 잠금 없이 읽으므로 최종 판단은 아래 트랜잭션에서 다시 한다.
    const lockedBefore = lockedUntil(
      inLane(await attemptsOf(prisma, user.id), trusted),
      new Date(),
    );
    if (lockedBefore) throw lockedError(lockedBefore, trusted);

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
      const lane = inLane(attempts, trusted);
      const until = lockedUntil(lane, now);
      if (until) throw lockedError(until, trusted);

      if (matches) {
        // 이 칸만 지운다. 신뢰 칸에서 맞혔다고 익명 칸을 지우면, 주인이 로그인할 때마다
        // 이메일만 아는 사람에게 5번을 새로 채워 준다.
        await deleteAttempts(tx, lane);
        return true;
      }

      // 창이 지난 기록은 칸과 상관없이 지워 행이 계속 쌓이지 않게 한다. 비교 기준과 같은 시계를 쓰려고 failedAt을 직접 넣는다.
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
          trusted,
          ipAddress: origin.ip,
          userAgent: origin.userAgent?.slice(0, USER_AGENT_MAX_LENGTH) ?? null,
        },
      });
      // 틀렸다고 여기서 던지면 방금 넣은 실패 기록이 롤백된다. false를 받은 호출부가 커밋 뒤에 던진다.
      return false;
    });
  },
};
