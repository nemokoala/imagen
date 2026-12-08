import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/constants/auth.constants";

/** 이름으로 쿠키를 꺼내는 저장소. next/headers의 cookies()가 여기에 맞는다. */
interface CookieReader {
  get(name: string): { value: string } | undefined;
}

export const sessionService = {
  /**
   * 로그인 토큰 쿠키가 있는지만 본다. 토큰이 유효한지는 보지 않는다.
   * 액세스 토큰이 만료돼 브라우저에서 지워져도 리프레시 토큰으로 갱신해 로그인을 이어 가므로 둘 중 하나면 된다.
   */
  hasSessionCookie(cookieStore: CookieReader): boolean {
    return [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE].some(
      (name) => !!cookieStore.get(name)?.value,
    );
  },
};
