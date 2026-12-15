import { randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import * as Sentry from "@sentry/nextjs";
import { ApiError } from "@/lib/errors/AppError";
import { captureUnexpectedError } from "@/lib/errors/errorHandler";
import { authService } from "@/lib/services/auth/authService";
import { socialSignupService } from "@/lib/services/auth/socialSignupService";
import { discordService } from "@/lib/services/logs/logService";
import {
  AUTH_COOKIE_OPTIONS,
  GOOGLE_OAUTH_STATE_COOKIE,
  GOOGLE_OAUTH_STATE_COOKIE_PATH,
  GOOGLE_OAUTH_STATE_TTL_SECONDS,
  SOCIAL_CONSENT_PATH,
} from "@/constants/auth.constants";

const AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
// ID 토큰의 iss는 두 모양 중 하나다.
// 출처: https://developers.google.com/identity/openid-connect/openid-connect#validatinganidtoken
const ID_TOKEN_ISSUERS: ReadonlySet<string> = new Set([
  "https://accounts.google.com",
  "accounts.google.com",
]);
// Google 응답 시간이 길어지면 콜백 요청이 계속 붙잡혀 있으므로 끊는다.
const GOOGLE_TIMEOUT_MS = 10_000;

// 로그인 화면(/auth/login?error=)에 보여 줄 문구. 서버 문구는 한국어 한 벌이고 화면에서 영어로 바꾼다
// (apiErrorMessages.ts). 이름이 _MESSAGE로 끝나야 apiErrorMessages.test.ts가 번역 누락을 잡는다.
const LOGIN_FAILED_MESSAGE = "Google 로그인 중 오류가 발생했습니다.";
const CANCELED_MESSAGE = "Google 로그인이 취소되었습니다.";
const NOT_CONFIGURED_MESSAGE = "Google 로그인 설정이 완료되지 않았습니다.";
const STATE_MISMATCH_MESSAGE =
  "로그인 요청이 만료되었습니다. 다시 시도해주세요.";
const TOKEN_FAILED_MESSAGE = "Google 토큰을 받을 수 없습니다.";
const PROFILE_FAILED_MESSAGE = "Google 계정 정보를 확인할 수 없습니다.";

// 토큰 요청 실패 중 사용자 쪽 실패. invalid_grant는 인가 코드를 두 번 쓰거나(콜백 주소 새로 고침)
// 만료된 코드를 쓴 경우라 다시 로그인하면 된다. 그 밖(invalid_client 시크릿·클라이언트 ID,
// redirect_uri_mismatch, unauthorized_client 등)은 모든 구글 로그인을 막는 설정 문제다.
// 출처: https://developers.google.com/identity/protocols/oauth2/web-server#exchange-authorization-code
const USER_SIDE_TOKEN_ERRORS: ReadonlySet<string> = new Set(["invalid_grant"]);

// Sentry 문구·서버 로그에 넣는 error 값은 이 모양일 때만 쓴다(invalid_grant 등).
// 값의 종류가 몇 가지뿐이어야 Sentry의 같은 오류 거르기(lib/sentry/throttle.ts)가 듣고,
// 설명 문장처럼 인가 코드를 담을 수 있는 값이 섞여 들어오지 않는다.
const ERROR_TOKEN_PATTERN = /^[A-Za-z0-9_]{1,40}$/;

const REQUIRED_ENV = [
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GOOGLE_REDIRECT_URI",
] as const;

export interface GoogleOAuthConfig {
  clientId: string;
  clientSecret: string;
  redirectUri: string;
}

/** ID 토큰에서 꺼낸 가입·로그인에 쓰는 값 */
export interface GoogleProfile {
  googleId: string;
  email: string;
  emailVerified: boolean;
  name: string | null;
  picture: string | null;
}

/**
 * Sentry·서버 로그에 남겨도 되는 Google 오류 응답 값.
 * error_description은 인가 코드를 담을 수 있어 넣지 않는다.
 */
export interface GoogleErrorDetail {
  status: number;
  error?: string;
}

/** 설정이나 Google 쪽 문제로 구글 로그인이 막혔을 때 Sentry로 보내는 오류 */
export class GoogleLoginProblem extends Error {
  constructor(message: string) {
    super(message);
    this.name = "GoogleLoginProblem";
  }
}

/** 실패한 콜백을 로그인 화면으로 돌려보낼 주소 */
const loginErrorPath = (message: string) =>
  `/auth/login?error=${encodeURIComponent(message)}`;

const describeDetail = ({ status, error }: GoogleErrorDetail) =>
  [`HTTP ${status}`, error && `error=${error}`].filter(Boolean).join(", ");

const decodeJwtPayload = (token: string): unknown => {
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  try {
    return JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
  } catch {
    return null;
  }
};

const optionalString = (value: unknown): string | null =>
  typeof value === "string" && value.trim() ? value.trim() : null;

export const googleAuthService = {
  /** 구글 OAuth 환경 변수를 읽는다. 빠졌으면 빠진 변수의 이름(값은 넣지 않는다)을 담은 오류를 돌려준다. */
  readConfig():
    | { ok: true; config: GoogleOAuthConfig }
    | { ok: false; problem: GoogleLoginProblem } {
    const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
    if (missing.length > 0) {
      return {
        ok: false,
        problem: new GoogleLoginProblem(
          `구글 OAuth 환경 변수가 없습니다: ${missing.join(", ")}`,
        ),
      };
    }
    return {
      ok: true,
      config: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        redirectUri: process.env.GOOGLE_REDIRECT_URI!,
      },
    };
  },

  /**
   * Google 동의 화면 주소. 기본 범위(openid·email·profile)만 받는다. 이 범위만 쓰면 앱 게시에
   * 보안 심사가 필요 없다. select_account는 여러 계정을 쓰는 사람이 매번 계정을 고르게 한다.
   */
  buildAuthorizeUrl(config: GoogleOAuthConfig, state: string): string {
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: "code",
      scope: "openid email profile",
      state,
      prompt: "select_account",
    });
    return `${AUTHORIZE_URL}?${params}`;
  },

  /**
   * 콜백의 state가 시작할 때 쿠키에 구운 값과 같은지 본다. 다르면 이 브라우저가 시작하지 않은
   * 로그인이다(다른 사람의 인가 코드로 그 사람 계정에 로그인시키는 CSRF). 길이가 달라도 false다.
   */
  isStateValid(expected: string | undefined, received: string | null): boolean {
    if (!expected || !received) return false;
    const a = Buffer.from(expected);
    const b = Buffer.from(received);
    return a.length === b.length && timingSafeEqual(a, b);
  },

  /**
   * 토큰 응답의 ID 토큰을 읽는다. 토큰 엔드포인트에서 TLS로 직접 받은 토큰이라 서명 대신 발급자·대상·만료만
   * 확인한다(OpenID Connect Core 3.1.3.7). 쓸 수 없으면 Sentry로 보낼 이유(값은 넣지 않는다)를 돌려준다.
   */
  parseIdToken(
    idToken: unknown,
    clientId: string,
    nowMs: number = Date.now(),
  ): { ok: true; profile: GoogleProfile } | { ok: false; reason: string } {
    if (typeof idToken !== "string") {
      return { ok: false, reason: "ID 토큰 없음" };
    }
    const payload = decodeJwtPayload(idToken);
    if (
      typeof payload !== "object" ||
      payload === null ||
      Array.isArray(payload)
    ) {
      return { ok: false, reason: "ID 토큰 형식 오류" };
    }
    const claims = payload as Record<string, unknown>;
    if (typeof claims.iss !== "string" || !ID_TOKEN_ISSUERS.has(claims.iss)) {
      return { ok: false, reason: "ID 토큰 발급자 불일치" };
    }
    if (claims.aud !== clientId) {
      return { ok: false, reason: "ID 토큰 대상 불일치" };
    }
    if (typeof claims.exp !== "number" || claims.exp * 1000 <= nowMs) {
      return { ok: false, reason: "ID 토큰 만료" };
    }
    const googleId = optionalString(claims.sub);
    const email = optionalString(claims.email);
    if (!googleId || !email) {
      return { ok: false, reason: "ID 토큰에 sub·email 없음" };
    }
    return {
      ok: true,
      profile: {
        googleId,
        email,
        emailVerified: claims.email_verified === true,
        name: optionalString(claims.name),
        picture: optionalString(claims.picture),
      },
    };
  },

  /** Google 오류 응답에서 남겨도 되는 값만 뽑는다. 본문이 JSON 객체가 아니면 상태만 남긴다. */
  readErrorDetail(status: number, body: string): GoogleErrorDetail {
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
    const error = (parsed as Record<string, unknown>).error;
    return typeof error === "string" && ERROR_TOKEN_PATTERN.test(error)
      ? { status, error }
      : { status };
  },

  /**
   * 토큰 요청 실패 중 Sentry로 보낼 것이면 보낼 오류를, 사용자 쪽 실패(인가 코드 만료·재사용)면 null을 돌려준다.
   * error가 없으면 어느 쪽인지 알 수 없어 보낸다. 같은 오류는 10분에 한 번만 가므로 많이 쌓이지 않는다.
   */
  tokenFailureProblem(detail: GoogleErrorDetail): GoogleLoginProblem | null {
    if (detail.error && USER_SIDE_TOKEN_ERRORS.has(detail.error)) return null;
    return new GoogleLoginProblem(
      `구글 토큰 요청 실패 (${describeDetail(detail)})`,
    );
  },

  /**
   * 콜백이 실패했을 때 로그인 화면에 보여 줄 문구.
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

  /**
   * 구글 로그인 운영 문제를 Sentry로 보낸다. 콜백은 오류를 잡아 로그인 화면으로 돌려보내므로
   * errorHandler를 거치지 않는다. 문구(상태·오류 값)마다 이슈를 나눈다.
   */
  reportProblem(problem: GoogleLoginProblem): void {
    Sentry.captureException(problem, {
      tags: { area: "google-login" },
      fingerprint: ["google-login", problem.message],
    });
  },

  /**
   * 로그인을 시작한다. state를 쿠키에 굽고 Google 동의 화면 주소를 돌려준다.
   * 설정이 빠졌으면 로그인 화면 주소를 돌려준다(버튼이 이 주소로 바로 이동하므로 JSON 오류를 보이지 않는다).
   */
  async startLogin(): Promise<string> {
    const result = this.readConfig();
    if (!result.ok) {
      console.error(result.problem.message);
      this.reportProblem(result.problem);
      return loginErrorPath(NOT_CONFIGURED_MESSAGE);
    }
    const state = randomBytes(32).toString("base64url");
    (await cookies()).set(GOOGLE_OAUTH_STATE_COOKIE, state, {
      ...AUTH_COOKIE_OPTIONS,
      path: GOOGLE_OAUTH_STATE_COOKIE_PATH,
      maxAge: GOOGLE_OAUTH_STATE_TTL_SECONDS,
    });
    return this.buildAuthorizeUrl(result.config, state);
  },

  /**
   * Google이 돌려보낸 콜백을 처리하고 이동할 경로를 돌려준다. 오류를 던지지 않고 로그인 화면 경로로 바꾼다.
   * 성공하면 authService가 로그인 쿠키를 굽고, 화면이 사용자 정보를 받아 가는 콜백 페이지로 보낸다.
   */
  async finishLogin(params: {
    code: string | null;
    error: string | null;
    state: string | null;
  }): Promise<string> {
    const cookieStore = await cookies();
    const expectedState = cookieStore.get(GOOGLE_OAUTH_STATE_COOKIE)?.value;
    // 한 번 쓴 state는 다시 쓰지 못하게 바로 지운다.
    cookieStore.delete({
      name: GOOGLE_OAUTH_STATE_COOKIE,
      path: GOOGLE_OAUTH_STATE_COOKIE_PATH,
    });

    // 동의 화면에서 취소하면 error=access_denied로 돌아온다. state보다 먼저 봐야 취소가 만료로 보이지 않는다.
    if (params.error) return loginErrorPath(CANCELED_MESSAGE);
    if (!this.isStateValid(expectedState, params.state)) {
      return loginErrorPath(STATE_MISMATCH_MESSAGE);
    }
    if (!params.code) return loginErrorPath(TOKEN_FAILED_MESSAGE);

    const result = this.readConfig();
    if (!result.ok) {
      console.error(result.problem.message);
      this.reportProblem(result.problem);
      return loginErrorPath(NOT_CONFIGURED_MESSAGE);
    }
    const { config } = result;

    try {
      const tokenResponse = await fetch(TOKEN_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "authorization_code",
          code: params.code,
          client_id: config.clientId,
          client_secret: config.clientSecret,
          redirect_uri: config.redirectUri,
        }),
        signal: AbortSignal.timeout(GOOGLE_TIMEOUT_MS),
      });

      if (!tokenResponse.ok) {
        // 본문 전체는 찍지 않는다. error_description에 인가 코드가 들어갈 수 있고, 서버 SDK가 console 출력을
        // breadcrumb으로 모아 같은 요청의 Sentry 이벤트에 붙일 수 있다.
        const detail = this.readErrorDetail(
          tokenResponse.status,
          await tokenResponse.text(),
        );
        console.error("구글 토큰 요청 실패:", detail);
        const problem = this.tokenFailureProblem(detail);
        if (problem) this.reportProblem(problem);
        return loginErrorPath(TOKEN_FAILED_MESSAGE);
      }

      const tokenData: { id_token?: unknown } = await tokenResponse.json();
      const parsed = this.parseIdToken(tokenData.id_token, config.clientId);
      if (!parsed.ok) {
        // 방금 Google에서 직접 받은 토큰이 이상하면 설정이나 Google 쪽 문제라 늘 보낸다.
        this.reportProblem(
          new GoogleLoginProblem(`구글 ID 토큰 확인 실패 (${parsed.reason})`),
        );
        return loginErrorPath(PROFILE_FAILED_MESSAGE);
      }

      const { profile } = parsed;
      const user = await authService.loginWithGoogle({
        googleId: profile.googleId,
        email: profile.email,
        emailVerified: profile.emailVerified,
        name: profile.name,
        profileImageUrl: profile.picture,
      });

      // 처음 온 계정은 여기서 만들지 않고 약관 동의 화면으로 보낸다. 이메일 인증은 loginWithGoogle이 확인했다.
      if (!user) {
        await socialSignupService.hold({
          provider: "google",
          providerId: profile.googleId,
          email: profile.email,
          name: profile.name,
          profileImageUrl: profile.picture,
        });
        return SOCIAL_CONSENT_PATH;
      }

      // 일반 채널이라 이메일·닉네임은 넣지 않고 ID만 보낸다.
      discordService.sendLog(`구글 로그인 성공: user #${user.id}`);
      return "/auth/google/callback?google_login=success";
    } catch (error) {
      console.error("구글 로그인 콜백 오류:", error);
      // 오류를 잡아 로그인 화면으로 돌려보내므로 errorHandler를 거치지 않는다. 가입 중 DB 오류나
      // Google 응답 시간 초과 같은 것만 보낸다(이미 가입된 이메일 같은 4xx는 보내지 않는다).
      captureUnexpectedError(error);
      return loginErrorPath(this.loginErrorMessage(error));
    }
  },
};
