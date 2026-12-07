import * as Sentry from "@sentry/nextjs";
import { ApiError } from "@/lib/errors/AppError";

// 원인을 사용자에게 보여 줄 수 없을 때 로그인 화면에 띄우는 문구
const LOGIN_FAILED_MESSAGE = "카카오 로그인 중 오류가 발생했습니다.";

// 토큰 요청 실패 중 사용자 쪽 실패. KOE320은 같은 인가 코드를 두 번 쓰거나(콜백 주소 새로 고침)
// 만료된 코드를 쓴 경우라 다시 로그인하면 된다. 그 밖(KOE010 client secret, KOE101 앱 키,
// KOE303 redirect_uri 불일치, KOE237 요청 수 초과 등)은 모든 카카오 로그인을 막는 설정·운영 문제다.
// KOE303도 error가 invalid_grant라서 error가 아니라 error_code로 가른다. 카카오 문서도 error_description은
// 바뀔 수 있으니 오류 코드로 처리하라고 한다.
// 출처: https://developers.kakao.com/docs/ko/kakaologin/trouble-shooting (액세스 토큰)
const USER_SIDE_TOKEN_ERROR_CODES: ReadonlySet<string> = new Set(["KOE320"]);

// Sentry 문구·서버 로그에 넣는 error·error_code는 이 모양일 때만 쓴다(invalid_grant, KOE320, -401).
// 값의 종류가 몇 가지뿐이어야 Sentry의 같은 오류 거르기(lib/sentry/throttle.ts)가 듣고,
// 설명 문장처럼 인가 코드·앱 키를 담은 값이 섞여 들어오지 않는다.
const ERROR_TOKEN_PATTERN = /^-?[A-Za-z0-9_]{1,40}$/;

const REQUIRED_ENV = [
  "KAKAO_CLIENT_ID",
  "KAKAO_CLIENT_SECRET",
  "KAKAO_REDIRECT_URI",
] as const;

/**
 * Sentry·서버 로그에 남겨도 되는 카카오 오류 응답 값.
 * 본문의 error_description(kauth)·msg(kapi)는 인가 코드나 앱 키를 담을 수 있어 넣지 않는다
 * (KOE320 메시지는 "authorization code not found for code=<인가 코드>"다).
 */
export interface KakaoErrorDetail {
  status: number;
  error?: string;
  errorCode?: string;
}

export interface KakaoOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

/** 설정이나 카카오 쪽 문제로 카카오 로그인이 막혔을 때 Sentry로 보내는 오류 */
export class KakaoLoginProblem extends Error {
  constructor(message: string) {
    super(message);
    this.name = "KakaoLoginProblem";
  }
}

const asErrorToken = (value: unknown): string | undefined => {
  const text =
    typeof value === "number" && Number.isInteger(value)
      ? String(value)
      : value;
  return typeof text === "string" && ERROR_TOKEN_PATTERN.test(text)
    ? text
    : undefined;
};

const describeDetail = ({ status, error, errorCode }: KakaoErrorDetail) =>
  [
    `HTTP ${status}`,
    error && `error=${error}`,
    errorCode && `error_code=${errorCode}`,
  ]
    .filter(Boolean)
    .join(", ");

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

/** 카카오 사용자 정보에서 가입·로그인(authService.loginWithKakao)에 넘기는 값 */
export interface KakaoProfile {
  kakaoId: string;
  email: string;
  nickname: string;
  profileImageUrl: string | null;
}

/** 실패하면 로그인 화면에 보여 줄 문구를 담는다 */
export type KakaoAuthResult =
  { ok: true; profile: KakaoProfile } | { ok: false; message: string };

const failed = (message: string): KakaoAuthResult => ({ ok: false, message });

export const kakaoAuthService = {
  /**
   * 콜백 쿼리(code·error)로 카카오 토큰을 받고 사용자 정보를 조회해 프로필을 돌려준다.
   * 실패하면 로그인 화면 문구를 돌려주고, 설정·카카오 쪽 문제면 Sentry로 보낸다.
   * 카카오에 닿지 않거나 응답이 JSON이 아닌 경우처럼 예상하지 못한 오류는 그대로 던져
   * 콜백의 catch(captureUnexpectedError)가 처리하게 한다.
   */
  async authenticate({
    code,
    error,
  }: {
    code: string | null;
    error: string | null;
  }): Promise<KakaoAuthResult> {
    if (error) return failed("카카오 로그인이 취소되었습니다.");
    if (!code) return failed("인증 코드를 받을 수 없습니다.");

    const kakaoConfig = this.readConfig();
    if (!kakaoConfig.ok) {
      // 모든 카카오 로그인이 막히는 운영 문제라 Sentry로 보낸다.
      console.error(kakaoConfig.problem.message);
      this.reportProblem(kakaoConfig.problem);
      return failed("카카오 OAuth 설정이 완료되지 않았습니다.");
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
        code,
      }),
    });

    if (!tokenResponse.ok) {
      // 본문 전체는 찍지 않는다. error_description에 인가 코드가 들어 있고, 서버 SDK가 console 출력을
      // breadcrumb으로 모아 같은 요청의 Sentry 이벤트에 붙일 수 있다.
      const detail = this.readErrorDetail(
        tokenResponse.status,
        await tokenResponse.text(),
      );
      console.error("카카오 토큰 요청 실패:", detail);
      // 인가 코드 재사용(콜백 주소 새로 고침)·만료는 평범한 실패라 보내지 않고, 설정 문제만 보낸다.
      const problem = this.tokenFailureProblem(detail);
      if (problem) this.reportProblem(problem);
      return failed("카카오 토큰을 받을 수 없습니다.");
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
      const detail = this.readErrorDetail(
        userInfoResponse.status,
        await userInfoResponse.text(),
      );
      console.error("카카오 사용자 정보 요청 실패:", detail);
      this.reportProblem(this.userInfoFailureProblem(detail));
      return failed("카카오 사용자 정보를 가져올 수 없습니다.");
    }

    const kakaoUserInfo: KakaoUserInfo = await userInfoResponse.json();

    return {
      ok: true,
      profile: {
        kakaoId: kakaoUserInfo.id.toString(),
        email:
          kakaoUserInfo.kakao_account.email ||
          `kakao_${kakaoUserInfo.id}@kakao.com`,
        nickname:
          kakaoUserInfo.kakao_account.profile?.nickname ||
          `카카오_${kakaoUserInfo.id}`,
        profileImageUrl:
          kakaoUserInfo.kakao_account.profile?.profile_image_url || null,
      },
    };
  },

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

  /** 카카오 OAuth 환경 변수를 읽는다. 빠졌으면 빠진 변수의 이름(값은 넣지 않는다)을 담은 오류를 돌려준다. */
  readConfig():
    | { ok: true; config: KakaoOAuthConfig }
    | { ok: false; problem: KakaoLoginProblem } {
    const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
    if (missing.length > 0) {
      return {
        ok: false,
        problem: new KakaoLoginProblem(
          `카카오 OAuth 환경 변수가 없습니다: ${missing.join(", ")}`,
        ),
      };
    }
    return {
      ok: true,
      config: {
        clientId: process.env.KAKAO_CLIENT_ID!,
        clientSecret: process.env.KAKAO_CLIENT_SECRET!,
        redirectUri: process.env.KAKAO_REDIRECT_URI!,
      },
    };
  },

  /**
   * 카카오 오류 응답에서 남겨도 되는 값만 뽑는다. 토큰 요청(kauth)은 error·error_code,
   * 사용자 정보 요청(kapi)은 숫자 code를 쓴다. 본문이 JSON 객체가 아니면(프록시의 HTML 오류 페이지 등) 상태만 남긴다.
   */
  readErrorDetail(status: number, body: string): KakaoErrorDetail {
    let parsed: unknown;
    try {
      parsed = JSON.parse(body);
    } catch {
      return { status };
    }
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return { status };
    }
    const fields = parsed as Record<string, unknown>;
    const error = asErrorToken(fields.error);
    const errorCode = asErrorToken(fields.error_code ?? fields.code);
    return {
      status,
      ...(error ? { error } : {}),
      ...(errorCode ? { errorCode } : {}),
    };
  },

  /**
   * 토큰 요청 실패 중 Sentry로 보낼 것이면 보낼 오류를, 사용자 쪽 실패(인가 코드 만료·재사용)면 null을 돌려준다.
   * error_code가 없으면 어느 쪽인지 알 수 없어 보낸다. 같은 오류는 10분에 한 번만 가므로 많이 쌓이지 않는다.
   */
  tokenFailureProblem(detail: KakaoErrorDetail): KakaoLoginProblem | null {
    if (detail.errorCode && USER_SIDE_TOKEN_ERROR_CODES.has(detail.errorCode)) {
      return null;
    }
    return new KakaoLoginProblem(
      `카카오 토큰 요청 실패 (${describeDetail(detail)})`,
    );
  },

  /** 사용자 정보 요청은 방금 받은 토큰으로 부르므로 실패하면 카카오 쪽이나 설정 문제로 보고 늘 보낸다. */
  userInfoFailureProblem(detail: KakaoErrorDetail): KakaoLoginProblem {
    return new KakaoLoginProblem(
      `카카오 사용자 정보 요청 실패 (${describeDetail(detail)})`,
    );
  },

  /**
   * 카카오 로그인 운영 문제를 Sentry로 보낸다. 콜백은 오류를 잡아 로그인 화면으로 돌려보내므로
   * errorHandler를 거치지 않는다. 토큰 실패는 오류 코드가 달라도 같은 줄에서 만들어져 스택으로는
   * 한 이슈로 묶이므로, 문구(상태·오류 코드)마다 이슈를 나눈다.
   */
  reportProblem(problem: KakaoLoginProblem): void {
    Sentry.captureException(problem, {
      tags: { area: "kakao-login" },
      fingerprint: ["kakao-login", problem.message],
    });
  },
};
