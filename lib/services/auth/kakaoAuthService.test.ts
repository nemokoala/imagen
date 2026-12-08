import { afterEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { KakaoLoginProblem, kakaoAuthService } from "./kakaoAuthService";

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
