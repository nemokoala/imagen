import { describe, expect, it } from "vitest";
import { sessionService } from "./sessionService";

/** next/headers의 cookies()처럼 이름으로 쿠키를 꺼내는 저장소. */
function cookieStore(values: Record<string, string>) {
  return {
    get: (name: string) =>
      name in values ? { name, value: values[name] } : undefined,
  };
}

describe("sessionService.hasSessionCookie", () => {
  it("로그인 토큰 쿠키가 없으면 false다", () => {
    expect(sessionService.hasSessionCookie(cookieStore({}))).toBe(false);
  });

  it("로그인과 상관없는 쿠키만 있으면 false다", () => {
    expect(
      sessionService.hasSessionCookie(cookieStore({ visited: "true" })),
    ).toBe(false);
  });

  // 로그인했던 브라우저라는 쿠키는 로그아웃한 뒤에도 남는다. 로그인 상태로 보면 로그아웃한 사람이 로그인 화면에 못 간다.
  it("로그인했던 브라우저 쿠키만 있으면 false다", () => {
    expect(
      sessionService.hasSessionCookie(cookieStore({ trustedBrowser: "t" })),
    ).toBe(false);
  });

  it("액세스 토큰만 있으면 true다", () => {
    expect(
      sessionService.hasSessionCookie(cookieStore({ accessToken: "a" })),
    ).toBe(true);
  });

  // 액세스 토큰이 만료돼 브라우저에서 지워져도 리프레시 토큰으로 갱신해 로그인을 이어 간다.
  it("리프레시 토큰만 있으면 true다", () => {
    expect(
      sessionService.hasSessionCookie(cookieStore({ refreshToken: "r" })),
    ).toBe(true);
  });

  it("값이 빈 토큰 쿠키는 없는 것으로 본다", () => {
    expect(
      sessionService.hasSessionCookie(
        cookieStore({ accessToken: "", refreshToken: "" }),
      ),
    ).toBe(false);
  });
});
