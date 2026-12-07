import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { kakaoAuthService } from "@/lib/services/auth/kakaoAuthService";
import { discordService } from "@/lib/services/logs/logService";
import { captureUnexpectedError } from "@/lib/errors/errorHandler";

export async function GET(req: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;

  try {
    const searchParams = req.nextUrl.searchParams;

    // 1. 카카오 토큰 받기와 사용자 정보 조회. 실패의 분류와 Sentry 전송은 서비스가 한다.
    const kakao = await kakaoAuthService.authenticate({
      code: searchParams.get("code"),
      error: searchParams.get("error"),
    });

    if (!kakao.ok) {
      return NextResponse.redirect(
        new URL(
          "/auth/login?error=" + encodeURIComponent(kakao.message),
          baseUrl,
        ),
      );
    }

    // 2. 카카오 로그인 처리 (사용자 생성 또는 업데이트, 토큰 발급)
    const user = await authService.loginWithKakao(kakao.profile);

    // Discord 로그 전송 (비동기, 응답 대기 안 함). 일반 채널이라 이메일·닉네임은 넣지 않고 ID만 보낸다.
    discordService.sendLog(`카카오 로그인 성공: user #${user.id}`);

    // 3. 로그인 성공 시 콜백 페이지로 리다이렉트
    // 쿠키는 authService에서 설정되므로, 프론트엔드에서 사용자 정보를 받을 수 있도록 쿼리 파라미터로 전달
    return NextResponse.redirect(
      new URL(
        `/auth/kakao/callback?kakao_login=success&user_id=${user.id}`,
        baseUrl,
      ),
    );
  } catch (error) {
    console.error("카카오 로그인 콜백 오류:", error);
    // 오류를 잡아 로그인 화면으로 돌려보내므로 errorHandler를 거치지 않는다. 가입 중 DB 오류 같은
    // 버그만 따로 보낸다(이미 가입된 이메일 같은 4xx는 보내지 않는다).
    captureUnexpectedError(error);
    // 이미 다른 방법으로 가입된 이메일 같은 사용자 쪽 오류는 그 문구를 보여 주고, 나머지는 일반 문구로 바꾼다.
    return NextResponse.redirect(
      new URL(
        "/auth/login?error=" +
          encodeURIComponent(kakaoAuthService.loginErrorMessage(error)),
        baseUrl,
      ),
    );
  }
}
