import { describe, expect, test } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { kakaoAuthService } from "./kakaoAuthService";

const GENERIC_MESSAGE = "카카오 로그인 중 오류가 발생했습니다.";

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
