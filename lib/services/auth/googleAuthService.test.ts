import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { browsers, type FakeBrowser } from "@/test/fakeBrowser";
import {
  GOOGLE_OAUTH_STATE_COOKIE,
  SOCIAL_SIGNUP_COOKIE,
} from "@/constants/auth.constants";
import { authService } from "@/lib/services/auth/authService";
import { GoogleLoginProblem, googleAuthService } from "./googleAuthService";
import { verifyPendingSocialProfile } from "./socialSignupService";

// 시작 라우트가 구운 state 쿠키가 같은 브라우저의 콜백 요청에 실려 가게 한다.
vi.mock("next/headers", async () => {
  const { browsers } = await import("@/test/fakeBrowser");
  return { cookies: () => browsers.cookies() };
});

// 가입·세션 발급은 DB 테스트(authService.db.test.ts)가 본다. 여기서는 콜백이 무엇을 넘기는지만 본다.
vi.mock("@/lib/services/auth/authService", () => ({
  authService: { loginWithGoogle: vi.fn() },
}));

vi.mock("@/lib/services/logs/logService", () => ({
  discordService: { sendLog: vi.fn() },
}));

const CLIENT_ID = "client-id.apps.googleusercontent.com";
const NOW_MS = Date.UTC(2026, 11, 14, 12, 0, 0);
const GENERIC_MESSAGE = "Google 로그인 중 오류가 발생했습니다.";

const loginPath = (message: string) =>
  `/auth/login?error=${encodeURIComponent(message)}`;

/** 서명 부분은 보지 않으므로 아무 값이나 넣는다. */
function idToken(claims: Record<string, unknown>): string {
  const encode = (value: unknown) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "RS256", typ: "JWT" })}.${encode(claims)}.signature`;
}

// Google ID 토큰의 클레임 모양
// 출처: https://developers.google.com/identity/openid-connect/openid-connect#an-id-tokens-payload
const validClaims = (overrides: Record<string, unknown> = {}) => ({
  iss: "https://accounts.google.com",
  aud: CLIENT_ID,
  sub: "110169484474386276334",
  email: "person@example.test",
  email_verified: true,
  name: "홍길동",
  picture: "https://lh3.googleusercontent.com/a/photo",
  iat: NOW_MS / 1000 - 10,
  exp: NOW_MS / 1000 + 3600,
  ...overrides,
});

const stubGoogleEnv = () => {
  vi.stubEnv("GOOGLE_CLIENT_ID", CLIENT_ID);
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "client-secret");
  vi.stubEnv("GOOGLE_REDIRECT_URI", "https://example.test/callback");
};

describe("readConfig", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("세 값이 모두 있으면 설정을 돌려준다", () => {
    stubGoogleEnv();
    expect(googleAuthService.readConfig()).toEqual({
      ok: true,
      config: {
        clientId: CLIENT_ID,
        clientSecret: "client-secret",
        redirectUri: "https://example.test/callback",
      },
    });
  });

  test("빠진 변수의 이름만 담고 값은 담지 않는다", () => {
    vi.stubEnv("GOOGLE_CLIENT_ID", "client-id-value");
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");
    vi.stubEnv("GOOGLE_REDIRECT_URI", undefined);

    const result = googleAuthService.readConfig();
    if (result.ok) throw new Error("설정 누락을 잡지 못했다");
    expect(result.problem).toBeInstanceOf(GoogleLoginProblem);
    expect(result.problem.message).toContain("GOOGLE_CLIENT_SECRET");
    expect(result.problem.message).toContain("GOOGLE_REDIRECT_URI");
    expect(result.problem.message).not.toContain("GOOGLE_CLIENT_ID");
    expect(result.problem.message).not.toContain("client-id-value");
  });
});

describe("buildAuthorizeUrl", () => {
  test("인가 코드 방식으로 기본 범위만 요청하고 state를 싣는다", () => {
    const url = new URL(
      googleAuthService.buildAuthorizeUrl(
        {
          clientId: CLIENT_ID,
          clientSecret: "client-secret",
          redirectUri: "https://example.test/callback",
        },
        "state-123",
      ),
    );
    expect(url.origin + url.pathname).toBe(
      "https://accounts.google.com/o/oauth2/v2/auth",
    );
    expect(Object.fromEntries(url.searchParams)).toEqual({
      client_id: CLIENT_ID,
      redirect_uri: "https://example.test/callback",
      response_type: "code",
      scope: "openid email profile",
      state: "state-123",
      prompt: "select_account",
    });
    // 시크릿은 브라우저로 가는 주소에 실리지 않는다.
    expect(url.toString()).not.toContain("client-secret");
  });
});

describe("isStateValid", () => {
  test("쿠키와 같은 값이면 통과한다", () => {
    expect(googleAuthService.isStateValid("abc123", "abc123")).toBe(true);
  });

  test.each([
    ["값이 다르다", "abc123", "abc124"],
    ["길이가 다르다", "abc123", "abc1234"],
    ["쿠키가 없다", undefined, "abc123"],
    ["콜백에 state가 없다", "abc123", null],
    ["둘 다 비었다", "", ""],
  ])("%s → 거절", (_, expected, received) => {
    expect(googleAuthService.isStateValid(expected, received)).toBe(false);
  });
});

describe("parseIdToken", () => {
  test("발급자·대상·만료가 맞으면 계정 정보를 꺼낸다", () => {
    expect(
      googleAuthService.parseIdToken(idToken(validClaims()), CLIENT_ID, NOW_MS),
    ).toEqual({
      ok: true,
      profile: {
        googleId: "110169484474386276334",
        email: "person@example.test",
        emailVerified: true,
        name: "홍길동",
        picture: "https://lh3.googleusercontent.com/a/photo",
      },
    });
  });

  test("https 없는 발급자(accounts.google.com)도 받는다", () => {
    const result = googleAuthService.parseIdToken(
      idToken(validClaims({ iss: "accounts.google.com" })),
      CLIENT_ID,
      NOW_MS,
    );
    expect(result.ok).toBe(true);
  });

  test("이름·사진이 없으면 null로 둔다", () => {
    const result = googleAuthService.parseIdToken(
      idToken(validClaims({ name: undefined, picture: "  " })),
      CLIENT_ID,
      NOW_MS,
    );
    expect(result).toMatchObject({
      ok: true,
      profile: { name: null, picture: null },
    });
  });

  test.each([
    ["false", false],
    ["문자열 'true'", "true"],
    ["없음", undefined],
  ])("email_verified가 %s면 인증되지 않은 이메일로 본다", (_, value) => {
    const result = googleAuthService.parseIdToken(
      idToken(validClaims({ email_verified: value })),
      CLIENT_ID,
      NOW_MS,
    );
    expect(result).toMatchObject({
      ok: true,
      profile: { emailVerified: false },
    });
  });

  test.each([
    ["다른 발급자", idToken(validClaims({ iss: "https://evil.example" }))],
    ["다른 클라이언트용 토큰", idToken(validClaims({ aud: "other-client" }))],
    ["만료된 토큰", idToken(validClaims({ exp: NOW_MS / 1000 }))],
    ["exp 없음", idToken(validClaims({ exp: undefined }))],
    ["sub 없음", idToken(validClaims({ sub: "" }))],
    ["email 없음", idToken(validClaims({ email: undefined }))],
    ["JWT가 아님", "not-a-jwt"],
    ["본문이 JSON이 아님", "a.bm90LWpzb24.c"],
    ["본문이 배열", `a.${Buffer.from("[]").toString("base64url")}.c`],
    ["문자열이 아님", undefined],
  ])("%s → 거절", (_, token) => {
    const result = googleAuthService.parseIdToken(token, CLIENT_ID, NOW_MS);
    expect(result.ok).toBe(false);
  });
});

describe("readErrorDetail", () => {
  test("error만 남기고 error_description은 버린다", () => {
    const detail = googleAuthService.readErrorDetail(
      400,
      JSON.stringify({
        error: "invalid_grant",
        error_description: "Bad Request code=SECRET-CODE",
      }),
    );
    expect(detail).toEqual({ status: 400, error: "invalid_grant" });
    expect(JSON.stringify(detail)).not.toContain("SECRET-CODE");
  });

  test.each([
    ["JSON이 아닌 본문", "<html>502 Bad Gateway</html>"],
    ["문장 모양의 error", JSON.stringify({ error: "code=SECRET is bad" })],
    ["배열 본문", "[]"],
  ])("%s는 상태만 남긴다", (_, body) => {
    expect(googleAuthService.readErrorDetail(502, body)).toEqual({
      status: 502,
    });
  });
});

describe("tokenFailureProblem", () => {
  test("인가 코드 재사용·만료(invalid_grant)는 사용자 쪽 실패라 보내지 않는다", () => {
    expect(
      googleAuthService.tokenFailureProblem({
        status: 400,
        error: "invalid_grant",
      }),
    ).toBeNull();
  });

  test.each(["invalid_client", "redirect_uri_mismatch", "unauthorized_client"])(
    "설정 문제(%s)는 보낸다",
    (error) => {
      const problem = googleAuthService.tokenFailureProblem({
        status: 401,
        error,
      });
      expect(problem).toBeInstanceOf(GoogleLoginProblem);
      expect(problem?.message).toContain(error);
    },
  );

  test("error가 없으면 원인을 알 수 없어 보낸다", () => {
    expect(
      googleAuthService.tokenFailureProblem({ status: 502 }),
    ).toBeInstanceOf(GoogleLoginProblem);
  });
});

describe("loginErrorMessage", () => {
  test("사용자 쪽 ApiError는 그 문구를 보여 준다", () => {
    const error = new ApiError(
      "다른 방법으로 가입된 이메일입니다.",
      409,
      "EMAIL_ALREADY_EXISTS",
    );
    expect(googleAuthService.loginErrorMessage(error)).toBe(error.message);
  });

  test.each([
    new ApiError("사용자 조회 중 DB 오류", 500),
    new Error("connect ECONNREFUSED 127.0.0.1:3306"),
    undefined,
  ])("그 밖은 일반 문구로 바꾼다 (%s)", (error) => {
    expect(googleAuthService.loginErrorMessage(error)).toBe(GENERIC_MESSAGE);
  });
});

describe("로그인 시작과 콜백", () => {
  let browser: FakeBrowser;
  const fetchMock = vi.fn<typeof fetch>();
  const loginWithGoogle = vi.mocked(authService.loginWithGoogle);

  beforeEach(() => {
    vi.clearAllMocks();
    stubGoogleEnv();
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(googleAuthService, "reportProblem").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    browser = browsers.open();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  /** 시작 라우트를 거친 뒤 동의 화면 주소에 실린 state를 돌려준다. */
  async function startAndGetState(): Promise<string> {
    const url = new URL(await googleAuthService.startLogin());
    return url.searchParams.get("state") as string;
  }

  const tokenResponse = (claims: Record<string, unknown> = validClaims()) =>
    new Response(
      JSON.stringify({
        access_token: "access",
        id_token: idToken({
          ...claims,
          exp: Date.now() / 1000 + 3600,
        }),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );

  test("시작하면 HttpOnly state 쿠키를 콜백 경로에만 굽고, 동의 화면 주소에 같은 값을 싣는다", async () => {
    const state = await startAndGetState();

    const cookie = browser.jar.get(GOOGLE_OAUTH_STATE_COOKIE);
    expect(cookie?.value).toBe(state);
    expect(state.length).toBeGreaterThanOrEqual(32);
    expect(cookie?.options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/api/auth/google",
      maxAge: 600,
    });
  });

  test("시작할 때마다 다른 state를 만든다", async () => {
    const first = await startAndGetState();
    const second = await startAndGetState();
    expect(first).not.toBe(second);
  });

  test("설정이 빠졌으면 쿠키 없이 로그인 화면으로 보내고 Sentry로 알린다", async () => {
    vi.stubEnv("GOOGLE_CLIENT_SECRET", "");

    expect(await googleAuthService.startLogin()).toBe(
      loginPath("Google 로그인 설정이 완료되지 않았습니다."),
    );
    expect(browser.jar.has(GOOGLE_OAUTH_STATE_COOKIE)).toBe(false);
    expect(googleAuthService.reportProblem).toHaveBeenCalledOnce();
  });

  test("성공하면 토큰을 받아 계정 정보를 넘기고 콜백 페이지로 보낸다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(tokenResponse());
    loginWithGoogle.mockResolvedValueOnce({ id: 7 } as never);

    const path = await googleAuthService.finishLogin({
      code: "auth-code",
      error: null,
      state,
    });

    expect(path).toBe("/auth/google/callback?google_login=success");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://oauth2.googleapis.com/token");
    expect(Object.fromEntries(init?.body as URLSearchParams)).toEqual({
      grant_type: "authorization_code",
      code: "auth-code",
      client_id: CLIENT_ID,
      client_secret: "client-secret",
      redirect_uri: "https://example.test/callback",
    });
    expect(loginWithGoogle).toHaveBeenCalledWith({
      googleId: "110169484474386276334",
      email: "person@example.test",
      emailVerified: true,
      name: "홍길동",
      profileImageUrl: "https://lh3.googleusercontent.com/a/photo",
    });
    // state는 한 번만 쓴다.
    expect(browser.jar.has(GOOGLE_OAUTH_STATE_COOKIE)).toBe(false);
    // 이미 가입한 계정이라 가입 대기 쿠키를 굽지 않는다.
    expect(browser.jar.has(SOCIAL_SIGNUP_COOKIE)).toBe(false);
  });

  test("처음 온 계정이면 만들지 않고 프로필을 가입 대기 쿠키에 둔 뒤 약관 동의 화면으로 보낸다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(tokenResponse());
    loginWithGoogle.mockResolvedValueOnce(null);

    const path = await googleAuthService.finishLogin({
      code: "auth-code",
      error: null,
      state,
    });

    expect(path).toBe("/auth/social/consent");
    const cookie = browser.jar.get(SOCIAL_SIGNUP_COOKIE);
    expect(cookie?.options).toMatchObject({
      httpOnly: true,
      sameSite: "lax",
      path: "/api/auth/social",
      maxAge: 1800,
    });
    expect(verifyPendingSocialProfile(cookie?.value ?? "")).toEqual({
      provider: "google",
      providerId: "110169484474386276334",
      email: "person@example.test",
      name: "홍길동",
      profileImageUrl: "https://lh3.googleusercontent.com/a/photo",
    });
  });

  test("같은 콜백 주소를 다시 열면(state 재사용) 토큰을 요청하지 않는다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(tokenResponse());
    loginWithGoogle.mockResolvedValueOnce({ id: 7 } as never);
    await googleAuthService.finishLogin({
      code: "auth-code",
      error: null,
      state,
    });

    const again = await googleAuthService.finishLogin({
      code: "auth-code",
      error: null,
      state,
    });

    expect(again).toBe(
      loginPath("로그인 요청이 만료되었습니다. 다시 시도해주세요."),
    );
    expect(fetchMock).toHaveBeenCalledOnce();
  });

  test.each([
    ["다른 브라우저가 시작한 state", "attacker-state"],
    ["state 없음", null],
  ])("%s → 거절하고 토큰을 요청하지 않는다", async (_, received) => {
    await startAndGetState();

    const path = await googleAuthService.finishLogin({
      code: "attacker-code",
      error: null,
      state: received,
    });

    expect(path).toBe(
      loginPath("로그인 요청이 만료되었습니다. 다시 시도해주세요."),
    );
    expect(fetchMock).not.toHaveBeenCalled();
    expect(loginWithGoogle).not.toHaveBeenCalled();
    expect(browser.jar.has(GOOGLE_OAUTH_STATE_COOKIE)).toBe(false);
  });

  test("시작하지 않은 브라우저(쿠키 없음)로 온 콜백은 거절한다", async () => {
    const path = await googleAuthService.finishLogin({
      code: "auth-code",
      error: null,
      state: "some-state",
    });
    expect(path).toBe(
      loginPath("로그인 요청이 만료되었습니다. 다시 시도해주세요."),
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("동의 화면에서 취소하면 취소 문구로 돌려보낸다", async () => {
    const state = await startAndGetState();

    const path = await googleAuthService.finishLogin({
      code: null,
      error: "access_denied",
      state,
    });

    expect(path).toBe(loginPath("Google 로그인이 취소되었습니다."));
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("인가 코드 재사용(invalid_grant)은 토큰 실패로 돌려보내고 Sentry로 보내지 않는다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 }),
    );

    const path = await googleAuthService.finishLogin({
      code: "used-code",
      error: null,
      state,
    });

    expect(path).toBe(loginPath("Google 토큰을 받을 수 없습니다."));
    expect(googleAuthService.reportProblem).not.toHaveBeenCalled();
    expect(loginWithGoogle).not.toHaveBeenCalled();
  });

  test("시크릿이 틀리면(invalid_client) Sentry로 보낸다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "invalid_client" }), {
        status: 401,
      }),
    );

    await googleAuthService.finishLogin({ code: "code", error: null, state });

    expect(googleAuthService.reportProblem).toHaveBeenCalledWith(
      expect.objectContaining({
        message: expect.stringContaining("invalid_client"),
      }),
    );
  });

  test("다른 클라이언트용 ID 토큰이면 가입시키지 않고 Sentry로 보낸다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(
      tokenResponse(validClaims({ aud: "other-client" })),
    );

    const path = await googleAuthService.finishLogin({
      code: "code",
      error: null,
      state,
    });

    expect(path).toBe(loginPath("Google 계정 정보를 확인할 수 없습니다."));
    expect(loginWithGoogle).not.toHaveBeenCalled();
    expect(googleAuthService.reportProblem).toHaveBeenCalledOnce();
  });

  test("이미 다른 방법으로 가입된 이메일이면 그 문구를 보여 준다", async () => {
    const state = await startAndGetState();
    fetchMock.mockResolvedValueOnce(tokenResponse());
    loginWithGoogle.mockRejectedValueOnce(
      new ApiError("다른 방법으로 가입된 이메일입니다.", 409),
    );

    const path = await googleAuthService.finishLogin({
      code: "code",
      error: null,
      state,
    });

    expect(path).toBe(loginPath("다른 방법으로 가입된 이메일입니다."));
  });

  test("Google 응답이 끊기면 일반 문구로 돌려보낸다", async () => {
    const state = await startAndGetState();
    fetchMock.mockRejectedValueOnce(new TypeError("fetch failed"));

    const path = await googleAuthService.finishLogin({
      code: "code",
      error: null,
      state,
    });

    expect(path).toBe(loginPath(GENERIC_MESSAGE));
  });
});
