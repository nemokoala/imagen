import jwt from "jsonwebtoken";
import {
  AUTH_COOKIE_OPTIONS,
  TRUSTED_BROWSER_COOKIE,
  TRUSTED_BROWSER_COOKIE_PATH,
  TRUSTED_BROWSER_MAX_ACCOUNTS,
  TRUSTED_BROWSER_TTL_SECONDS,
} from "@/constants/auth.constants";

// 이 모듈 밖에서는 이름을 댈 수 없는 표식이다. 호출부가 증거를 손으로 만들지 못하게 한다.
declare const minted: unique symbol;

/**
 * 이 요청이 이미 인증한 계정들. 비밀번호 실패를 어느 칸에 셀지 정하는 데만 쓴다.
 * 이 모듈만 만든다. 신뢰는 서명을 확인한 쿠키나 로그인 세션에서만 나온다.
 */
export type TrustProof = {
  readonly userIds: readonly number[];
  readonly [minted]: true;
};

/** next/headers의 cookies()가 맞는다. */
interface CookieReader {
  get(name: string): { value: string } | undefined;
}

interface CookieWriter extends CookieReader {
  set(
    name: string,
    value: string,
    options: typeof AUTH_COOKIE_OPTIONS & { path: string; maxAge: number },
  ): unknown;
}

// 액세스 토큰과 같은 키로 서명하므로 type으로 구분한다. 액세스 토큰은 type "access"만 받는다.
const TOKEN_TYPE = "trustedBrowser";

const mint = (userIds: readonly number[]) => ({ userIds }) as TrustProof;

/** 쿠키를 검증해 기억한 계정 목록을 꺼낸다. 서명·종류·만료·모양 중 하나라도 틀리면 null이다. */
function rememberedUserIds(cookieStore: CookieReader): number[] | null {
  const token = cookieStore.get(TRUSTED_BROWSER_COOKIE)?.value;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string);
    if (typeof payload !== "object" || payload.type !== TOKEN_TYPE) {
      return null;
    }
    const { userIds } = payload;
    return Array.isArray(userIds) && userIds.every(Number.isInteger)
      ? userIds
      : null;
  } catch {
    return null;
  }
}

export const trustedBrowser = {
  /** 이 브라우저의 쿠키가 기억하는 계정들의 증거. 쿠키가 없거나 검증에 실패하면 null(익명 칸)이다. */
  proofFrom(cookieStore: CookieReader): TrustProof | null {
    const userIds = rememberedUserIds(cookieStore);
    return userIds ? mint(userIds) : null;
  },

  /** 라우트가 로그인 쿠키(getUserIdFromCookie)로 이미 확인한 사용자의 증거. 탈퇴 확인이 쓴다. */
  proofFromSession(userId: number): TrustProof {
    return mint([userId]);
  },

  /**
   * 이 브라우저가 이 계정을 기억하게 한다. 세션을 굽거나 갱신할 때 부른다.
   * 부를 때마다 수명을 새로 시작하고, 이 계정을 맨 앞에 두며, 넘치는 오래된 계정은 잊는다.
   * 세션을 갱신하는 곳(갱신 API, 이미지 API의 서버 쪽 갱신)이 모두 /api 아래라 기존 목록이 보인다.
   * 경로를 /api/auth로 좁히면 이미지 API의 갱신이 목록을 못 보고 이 계정 하나로 덮어쓴다.
   */
  remember(cookieStore: CookieWriter, userId: number): void {
    const others = (rememberedUserIds(cookieStore) ?? []).filter(
      (id) => id !== userId,
    );
    const userIds = [userId, ...others].slice(0, TRUSTED_BROWSER_MAX_ACCOUNTS);
    const token = jwt.sign(
      { type: TOKEN_TYPE, userIds },
      process.env.JWT_SECRET as string,
      { expiresIn: TRUSTED_BROWSER_TTL_SECONDS },
    );
    cookieStore.set(TRUSTED_BROWSER_COOKIE, token, {
      ...AUTH_COOKIE_OPTIONS,
      path: TRUSTED_BROWSER_COOKIE_PATH,
      maxAge: TRUSTED_BROWSER_TTL_SECONDS,
    });
  },
};
