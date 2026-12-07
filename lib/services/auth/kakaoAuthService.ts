import { ApiError } from "@/lib/errors/AppError";

// 원인을 사용자에게 보여 줄 수 없을 때 로그인 화면에 띄우는 문구
const LOGIN_FAILED_MESSAGE = "카카오 로그인 중 오류가 발생했습니다.";

export const kakaoAuthService = {
  /**
   * 콜백이 실패했을 때 로그인 화면(`/auth/login?error=`)에 보여 줄 문구.
   * 사용자 쪽 4xx ApiError(이미 다른 방법으로 가입된 이메일 등)는 그 문구를 그대로 보여 주고,
   * 그 밖은 내부 정보가 담길 수 있어 일반 문구로 바꾼다.
   */
  loginErrorMessage(error: unknown): string {
    return error instanceof ApiError &&
      error.statusCode >= 400 &&
      error.statusCode < 500
      ? error.message
      : LOGIN_FAILED_MESSAGE;
  },
};
