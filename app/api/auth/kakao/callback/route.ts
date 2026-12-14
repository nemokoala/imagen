import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { kakaoAuthService } from "@/lib/services/auth/kakaoAuthService";
import { socialSignupService } from "@/lib/services/auth/socialSignupService";
import { kakaoPlaceholderEmail } from "@/lib/user/email";
import { SOCIAL_CONSENT_PATH } from "@/constants/auth.constants";
import { discordService } from "@/lib/services/logs/logService";
import { captureUnexpectedError } from "@/lib/errors/errorHandler";

interface KakaoTokenResponse {
  access_token: string;
  token_type: string;
  refresh_token?: string;
  expires_in: number;
  scope?: string;
  refresh_token_expires_in?: number;
}

interface KakaoUserInfo {
  id: number;
  kakao_account: {
    email?: string;
    profile?: {
      nickname?: string;
      profile_image_url?: string;
      thumbnail_image_url?: string;
    };
  };
}

export async function GET(req: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;

  try {
    const searchParams = req.nextUrl.searchParams;
    const code = searchParams.get("code");
    const error = searchParams.get("error");

    // 에러 처리
    if (error) {
      return NextResponse.redirect(
        new URL(
          `/auth/login?error=${encodeURIComponent(
            "카카오 로그인이 취소되었습니다.",
          )}`,
          baseUrl,
        ),
      );
    }

    if (!code) {
      return NextResponse.redirect(
        new URL(
          "/auth/login?error=" +
            encodeURIComponent("인증 코드를 받을 수 없습니다."),
          baseUrl,
        ),
      );
    }

    const kakaoConfig = kakaoAuthService.readConfig();

    if (!kakaoConfig.ok) {
      // 모든 카카오 로그인이 막히는 운영 문제라 Sentry로 보낸다.
      console.error(kakaoConfig.problem.message);
      kakaoAuthService.reportProblem(kakaoConfig.problem);
      return NextResponse.redirect(
        new URL(
          "/auth/login?error=" +
            encodeURIComponent("카카오 OAuth 설정이 완료되지 않았습니다."),
          baseUrl,
        ),
      );
    }

    // 1. 카카오 액세스 토큰 받기
    const tokenResponse = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: kakaoConfig.config.clientId,
        client_secret: kakaoConfig.config.clientSecret,
        redirect_uri: kakaoConfig.config.redirectUri,
        code: code,
      }),
    });

    if (!tokenResponse.ok) {
      // 본문 전체는 찍지 않는다. error_description에 인가 코드가 들어 있고, 서버 SDK가 console 출력을
      // breadcrumb으로 모아 같은 요청의 Sentry 이벤트에 붙일 수 있다.
      const detail = kakaoAuthService.readErrorDetail(
        tokenResponse.status,
        await tokenResponse.text(),
      );
      console.error("카카오 토큰 요청 실패:", detail);
      // 인가 코드 재사용(콜백 주소 새로 고침)·만료는 평범한 실패라 보내지 않고, 설정 문제만 보낸다.
      const problem = kakaoAuthService.tokenFailureProblem(detail);
      if (problem) kakaoAuthService.reportProblem(problem);
      return NextResponse.redirect(
        new URL(
          "/auth/login?error=" +
            encodeURIComponent("카카오 토큰을 받을 수 없습니다."),
          baseUrl,
        ),
      );
    }

    const tokenData: KakaoTokenResponse = await tokenResponse.json();

    // 2. 카카오 사용자 정보 가져오기
    const userInfoResponse = await fetch("https://kapi.kakao.com/v2/user/me", {
      method: "GET",
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
      },
    });

    if (!userInfoResponse.ok) {
      const detail = kakaoAuthService.readErrorDetail(
        userInfoResponse.status,
        await userInfoResponse.text(),
      );
      console.error("카카오 사용자 정보 요청 실패:", detail);
      kakaoAuthService.reportProblem(
        kakaoAuthService.userInfoFailureProblem(detail),
      );
      return NextResponse.redirect(
        new URL(
          "/auth/login?error=" +
            encodeURIComponent("카카오 사용자 정보를 가져올 수 없습니다."),
          baseUrl,
        ),
      );
    }

    const kakaoUserInfo: KakaoUserInfo = await userInfoResponse.json();

    // 3. 카카오 로그인 처리. 처음 들어온 계정은 여기서 만들지 않고 약관 동의 화면으로 보낸다.
    const kakaoId = kakaoUserInfo.id.toString();
    const kakaoProfile = {
      provider: "kakao" as const,
      providerId: kakaoId,
      email:
        kakaoUserInfo.kakao_account.email || kakaoPlaceholderEmail(kakaoId),
      // 비었거나 닉네임 규칙에 맞지 않으면 가입할 때 "카카오_<회원번호>"로 바꾼다.
      name: kakaoUserInfo.kakao_account.profile?.nickname || null,
      profileImageUrl:
        kakaoUserInfo.kakao_account.profile?.profile_image_url || null,
    };
    const user = await authService.loginWithKakao(kakaoProfile);

    if (!user) {
      await socialSignupService.hold(kakaoProfile);
      return NextResponse.redirect(new URL(SOCIAL_CONSENT_PATH, baseUrl));
    }

    // Discord 로그 전송 (비동기, 응답 대기 안 함). 일반 채널이라 이메일·닉네임은 넣지 않고 ID만 보낸다.
    discordService.sendLog(`카카오 로그인 성공: user #${user.id}`);

    // 4. 로그인 성공 시 콜백 페이지로 리다이렉트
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
