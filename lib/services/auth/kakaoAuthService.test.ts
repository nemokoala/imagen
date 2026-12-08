import * as Sentry from "@sentry/nextjs";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { KakaoLoginProblem, kakaoAuthService } from "./kakaoAuthService";

vi.mock("@sentry/nextjs", () => ({ captureException: vi.fn() }));

const GENERIC_MESSAGE = "카카오 로그인 중 오류가 발생했습니다.";

// 카카오 토큰 오류 응답(kauth). 실제 응답처럼 error_description에 인가 코드가 들어 있다.
// 출처: developers.kakao.com/docs/ko/kakaologin/trouble-shooting 의 KOE320 메시지 형식
const tokenErrorBody = (error: string, errorCode?: string) =>
  JSON.stringify({
    error,
    error_description: "authorization code not found for code=SECRET-CODE",
    ...(errorCode ? { error_code: errorCode } : {}),
  });

describe("loginErrorMessage", () => {
  test.each([
    new ApiError(
      "카카오 로그인 정보가 올바르지 않습니다.",
      400,
      "INVALID_KAKAO_DATA",
    ),
    new ApiError(
      "다른 방법으로 가입된 이메일입니다.",
      409,
      "EMAIL_ALREADY_EXISTS",
    ),
  ])("사용자 쪽 ApiError($statusCode)는 그 문구를 보여 준다", (error) => {
    expect(kakaoAuthService.loginErrorMessage(error)).toBe(error.message);
  });

  test("5xx ApiError는 문구를 내보내지 않고 일반 문구로 바꾼다", () => {
    expect(
      kakaoAuthService.loginErrorMessage(
        new ApiError("사용자 조회 중 DB 오류", 500),
      ),
    ).toBe(GENERIC_MESSAGE);
  });

  test.each([
    new Error("connect ECONNREFUSED 127.0.0.1:3306"),
    Object.assign(new Error("prisma P2034"), { code: "P2034" }),
    "문자열 오류",
    undefined,
  ])("ApiError가 아니면 일반 문구다 (%s)", (error) => {
    expect(kakaoAuthService.loginErrorMessage(error)).toBe(GENERIC_MESSAGE);
  });
});

describe("readConfig", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  test("세 값이 모두 있으면 설정을 돌려준다", () => {
    vi.stubEnv("KAKAO_CLIENT_ID", "client-id");
    vi.stubEnv("KAKAO_CLIENT_SECRET", "client-secret");
    vi.stubEnv("KAKAO_REDIRECT_URI", "https://example.test/callback");

    expect(kakaoAuthService.readConfig()).toEqual({
      ok: true,
      config: {
        clientId: "client-id",
        clientSecret: "client-secret",
        redirectUri: "https://example.test/callback",
      },
    });
  });

  test("빠진 변수의 이름만 담아 보낼 문제를 돌려준다", () => {
    vi.stubEnv("KAKAO_CLIENT_ID", "client-id-value");
    vi.stubEnv("KAKAO_CLIENT_SECRET", "");
    vi.stubEnv("KAKAO_REDIRECT_URI", undefined);

    const result = kakaoAuthService.readConfig();

    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.problem).toBeInstanceOf(KakaoLoginProblem);
    expect(result.problem.message).toContain("KAKAO_CLIENT_SECRET");
    expect(result.problem.message).toContain("KAKAO_REDIRECT_URI");
    expect(result.problem.message).not.toContain("KAKAO_CLIENT_ID");
    expect(result.problem.message).not.toContain("client-id-value");
  });
});

describe("readErrorDetail", () => {
  test("토큰 오류 응답에서 상태·error·error_code만 뽑고 error_description은 버린다", () => {
    expect(
      kakaoAuthService.readErrorDetail(
        401,
        tokenErrorBody("invalid_client", "KOE010"),
      ),
    ).toEqual({ status: 401, error: "invalid_client", errorCode: "KOE010" });
  });

  test("사용자 정보 오류 응답(kapi)은 숫자 code를 오류 코드로 쓰고 msg는 버린다", () => {
    const body = JSON.stringify({
      msg: "this access token does not exist",
      reason: "UNKNOWN",
      code: -401,
    });

    expect(kakaoAuthService.readErrorDetail(401, body)).toEqual({
      status: 401,
      errorCode: "-401",
    });
  });

  test.each(["<html>502 Bad Gateway</html>", "", "null", "[1,2]", '"text"'])(
    "본문이 JSON 객체가 아니면 상태만 남긴다 (%s)",
    (body) => {
      expect(kakaoAuthService.readErrorDetail(502, body)).toEqual({
        status: 502,
      });
    },
  );

  test("문자열이 아니거나 코드 모양이 아닌 값은 버린다", () => {
    const body = JSON.stringify({
      error: "authorization code not found for code=SECRET-CODE",
      error_code: { nested: "KOE320" },
    });

    expect(kakaoAuthService.readErrorDetail(400, body)).toEqual({
      status: 400,
    });
  });
});

describe("tokenFailureProblem", () => {
  const problemFor = (status: number, body: string) =>
    kakaoAuthService.tokenFailureProblem(
      kakaoAuthService.readErrorDetail(status, body),
    );

  test("인가 코드 재사용·만료(KOE320)는 사용자 쪽 실패라 보내지 않는다", () => {
    expect(problemFor(400, tokenErrorBody("invalid_grant", "KOE320"))).toBe(
      null,
    );
  });

  test("redirect_uri 불일치(KOE303)는 같은 invalid_grant여도 설정 문제라 보낸다", () => {
    const problem = problemFor(400, tokenErrorBody("invalid_grant", "KOE303"));

    expect(problem).toBeInstanceOf(KakaoLoginProblem);
    expect(problem?.message).toContain("KOE303");
  });

  test.each([
    ["잘못된 client secret", 401, "invalid_client", "KOE010"],
    ["없는 앱 키", 401, "invalid_client", "KOE101"],
    ["토큰 요청 수 초과", 400, "invalid_request", "KOE237"],
  ])("%s(%s %s %s)는 보낸다", (_, status, error, errorCode) => {
    const problem = problemFor(status, tokenErrorBody(error, errorCode));

    expect(problem).toBeInstanceOf(KakaoLoginProblem);
    expect(problem?.message).toContain(String(status));
    expect(problem?.message).toContain(error);
    expect(problem?.message).toContain(errorCode);
  });

  test("error_code 없이 invalid_grant만 온 응답은 어느 쪽인지 몰라 보낸다", () => {
    expect(problemFor(400, tokenErrorBody("invalid_grant"))).toBeInstanceOf(
      KakaoLoginProblem,
    );
  });

  test("본문을 읽지 못한 실패도 보낸다", () => {
    const problem = problemFor(502, "<html>502 Bad Gateway</html>");

    expect(problem).toBeInstanceOf(KakaoLoginProblem);
    expect(problem?.message).toContain("502");
  });

  test("보낼 문구에 인가 코드와 error_description은 들어가지 않는다", () => {
    const problem = problemFor(400, tokenErrorBody("invalid_grant", "KOE303"));

    expect(problem?.message).not.toContain("SECRET-CODE");
    expect(problem?.message).not.toContain("authorization code not found");
  });
});

describe("userInfoFailureProblem", () => {
  test("방금 받은 토큰으로 부른 요청이라 실패는 항상 보낸다", () => {
    const problem = kakaoAuthService.userInfoFailureProblem(
      kakaoAuthService.readErrorDetail(
        401,
        JSON.stringify({ msg: "this access token does not exist", code: -401 }),
      ),
    );

    expect(problem).toBeInstanceOf(KakaoLoginProblem);
    expect(problem.message).toContain("401");
    expect(problem.message).toContain("-401");
    expect(problem.message).not.toContain("this access token does not exist");
  });

  test("토큰 실패와 다른 문구라 같은 오류로 묶이지 않는다", () => {
    const detail = { status: 401, errorCode: "-401" };

    expect(kakaoAuthService.userInfoFailureProblem(detail).message).not.toBe(
      kakaoAuthService.tokenFailureProblem(detail)?.message,
    );
  });
});

describe("authenticate", () => {
  const TOKEN_URL = "https://kauth.kakao.com/oauth/token";
  const USER_INFO_URL = "https://kapi.kakao.com/v2/user/me";

  // 정해 두지 않은 호출은 실패시킨다. 실제 카카오로 나가지 않는다.
  const fetchMock = vi.fn<typeof fetch>(async () => {
    throw new Error("예상하지 못한 fetch 호출");
  });
  const captureException = vi.mocked(Sentry.captureException);
  const consoleError = vi.spyOn(console, "error");

  const tokenOk = () =>
    new Response(
      JSON.stringify({
        access_token: "KAKAO-ACCESS-TOKEN",
        token_type: "bearer",
        expires_in: 21599,
      }),
    );
  const userInfoOk = (kakaoAccount: unknown) =>
    new Response(JSON.stringify({ id: 4242, kakao_account: kakaoAccount }));

  /** 토큰 요청과 사용자 정보 요청에 차례로 응답한다 */
  const respond = (token: Response, userInfo?: Response) => {
    fetchMock.mockImplementation(async (input) => {
      const url = String(input);
      if (url === TOKEN_URL) return token;
      if (url === USER_INFO_URL && userInfo) return userInfo;
      throw new Error(`예상하지 못한 fetch 호출: ${url}`);
    });
  };

  const authenticate = (code: string | null = "SECRET-CODE") =>
    kakaoAuthService.authenticate({ code, error: null });

  /** Sentry와 서버 로그로 나간 모든 값 */
  const everythingSent = () =>
    JSON.stringify([
      captureException.mock.calls.map(([error, context]) => [
        String(error),
        context,
      ]),
      consoleError.mock.calls,
    ]);

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("KAKAO_CLIENT_ID", "client-id");
    vi.stubEnv("KAKAO_CLIENT_SECRET", "CLIENT-SECRET");
    vi.stubEnv("KAKAO_REDIRECT_URI", "https://example.test/callback");
    // 실패를 console.error로 남기므로 테스트 출력에서만 숨긴다.
    consoleError.mockImplementation(() => {});
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    fetchMock.mockReset();
    captureException.mockReset();
    consoleError.mockReset();
  });

  test("사용자가 동의를 취소했으면 카카오를 부르지 않는다", async () => {
    expect(
      await kakaoAuthService.authenticate({
        code: null,
        error: "access_denied",
      }),
    ).toEqual({ ok: false, message: "카카오 로그인이 취소되었습니다." });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(captureException).not.toHaveBeenCalled();
  });

  test("인가 코드가 없으면 카카오를 부르지 않는다", async () => {
    expect(await authenticate(null)).toEqual({
      ok: false,
      message: "인증 코드를 받을 수 없습니다.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("환경 변수가 빠졌으면 Sentry로 보내고 카카오를 부르지 않는다", async () => {
    vi.stubEnv("KAKAO_CLIENT_SECRET", "");

    expect(await authenticate()).toEqual({
      ok: false,
      message: "카카오 OAuth 설정이 완료되지 않았습니다.",
    });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(captureException.mock.calls[0][0]).toBeInstanceOf(KakaoLoginProblem);
  });

  test("성공하면 카카오 사용자 정보를 프로필로 바꿔 돌려준다", async () => {
    respond(
      tokenOk(),
      userInfoOk({
        email: "user@example.com",
        profile: {
          nickname: "카카오유저",
          profile_image_url: "https://k.kakaocdn.net/profile.jpg",
        },
      }),
    );

    expect(await authenticate()).toEqual({
      ok: true,
      profile: {
        kakaoId: "4242",
        email: "user@example.com",
        nickname: "카카오유저",
        profileImageUrl: "https://k.kakaocdn.net/profile.jpg",
      },
    });
    expect(captureException).not.toHaveBeenCalled();
  });

  test("토큰은 인가 코드와 앱 설정으로 받고, 사용자 정보는 받은 토큰으로 조회한다", async () => {
    respond(tokenOk(), userInfoOk({}));

    await authenticate();

    const [tokenUrl, tokenInit] = fetchMock.mock.calls[0];
    expect(tokenUrl).toBe(TOKEN_URL);
    expect(tokenInit?.method).toBe("POST");
    expect(Object.fromEntries(tokenInit?.body as URLSearchParams)).toEqual({
      grant_type: "authorization_code",
      client_id: "client-id",
      client_secret: "CLIENT-SECRET",
      redirect_uri: "https://example.test/callback",
      code: "SECRET-CODE",
    });
    const [userInfoUrl, userInfoInit] = fetchMock.mock.calls[1];
    expect(userInfoUrl).toBe(USER_INFO_URL);
    expect(userInfoInit?.headers).toEqual({
      Authorization: "Bearer KAKAO-ACCESS-TOKEN",
    });
  });

  test("이메일·닉네임·프로필 사진이 없으면 카카오 ID로 채운다", async () => {
    respond(tokenOk(), userInfoOk({}));

    expect(await authenticate()).toEqual({
      ok: true,
      profile: {
        kakaoId: "4242",
        email: "kakao_4242@kakao.com",
        nickname: "카카오_4242",
        profileImageUrl: null,
      },
    });
  });

  test("인가 코드 재사용·만료(KOE320)는 보내지 않고 사용자 정보도 조회하지 않는다", async () => {
    respond(
      new Response(tokenErrorBody("invalid_grant", "KOE320"), { status: 400 }),
    );

    expect(await authenticate()).toEqual({
      ok: false,
      message: "카카오 토큰을 받을 수 없습니다.",
    });
    expect(captureException).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  test("잘못된 client secret(KOE010)은 상태·오류 코드만 담아 보낸다", async () => {
    respond(
      new Response(tokenErrorBody("invalid_client", "KOE010"), {
        status: 401,
      }),
    );

    expect(await authenticate()).toEqual({
      ok: false,
      message: "카카오 토큰을 받을 수 없습니다.",
    });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(String(captureException.mock.calls[0][0])).toContain("KOE010");
    expect(everythingSent()).not.toMatch(
      /SECRET-CODE|CLIENT-SECRET|authorization code not found/,
    );
  });

  test("사용자 정보 요청이 실패하면 보내고, 토큰은 남기지 않는다", async () => {
    respond(
      tokenOk(),
      new Response(
        JSON.stringify({ msg: "this access token does not exist", code: -401 }),
        { status: 401 },
      ),
    );

    expect(await authenticate()).toEqual({
      ok: false,
      message: "카카오 사용자 정보를 가져올 수 없습니다.",
    });
    expect(captureException).toHaveBeenCalledTimes(1);
    expect(String(captureException.mock.calls[0][0])).toContain("-401");
    expect(everythingSent()).not.toMatch(
      /KAKAO-ACCESS-TOKEN|SECRET-CODE|this access token does not exist/,
    );
  });

  test("카카오에 닿지 않으면 오류를 그대로 던져 콜백의 catch가 처리하게 한다", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(authenticate()).rejects.toThrow("fetch failed");
    expect(captureException).not.toHaveBeenCalled();
  });
});
