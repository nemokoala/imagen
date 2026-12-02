import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { REFRESH_TOKEN_TTL_SECONDS } from "@/constants/auth.constants";

// 리프레시 토큰은 JWT가 아니라 무작위 문자열이다. 갱신할 때마다 DB를 조회하므로 서명이 필요 없고,
// 액세스 토큰과 같은 키로 서명되어 서로 바꿔 쓸 수 있는 문제도 생기지 않는다.
// DB에는 해시만 두어서, DB가 유출되어도 그 값으로 로그인할 수 없다.
function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export const refreshTokenService = {
  /** 로그인할 때 새 세션 토큰을 발급한다. 원문은 호출부가 쿠키에만 넣는다. */
  async issue(userId: number): Promise<{ token: string; expiresAt: Date }> {
    const token = crypto.randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_SECONDS * 1000);

    // 정리용 타이머를 따로 두지 않고 로그인할 때 만료된 행을 지운다. 로그인은 드물고 expiresAt 인덱스를 탄다.
    await prisma.refreshToken.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
    await prisma.refreshToken.create({
      data: { userId, tokenHash: hashToken(token), expiresAt },
    });

    return { token, expiresAt };
  },

  /** 살아 있는 토큰이면 사용자 ID를, 없거나 만료됐으면 null을 돌려준다. */
  async findUserId(token: string): Promise<number | null> {
    const row = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(token) },
      select: { userId: true, expiresAt: true },
    });
    if (!row || row.expiresAt <= new Date()) return null;
    return row.userId;
  },

  /** 세션 하나를 끝낸다. 이미 없는 토큰이어도 오류로 보지 않는다. */
  async revoke(token: string): Promise<void> {
    await prisma.refreshToken.deleteMany({
      where: { tokenHash: hashToken(token) },
    });
  },
};
