import type { init } from "@sentry/nextjs";

type SentryInitOptions = NonNullable<Parameters<typeof init>[0]>;

/**
 * Sentry로 보낼 데이터의 범위. 서버(sentry.server.config.ts)와 브라우저(instrumentation-client.ts)가 같이 쓴다.
 *
 * v11은 옵션을 비워 두면 쿠키·헤더·요청 본문·스택의 지역 변수·DB 쿼리 값·AI 입출력까지 모은다.
 * 이 앱에서는 그 안에 JWT 쿠키(accessToken·refreshToken), 로그인·탈퇴 요청의 비밀번호,
 * 이메일, 사용자가 쓴 프롬프트가 들어가므로 모두 끄고, 오류 메시지·스택·요청 경로만 보낸다.
 * 무엇을 켜려면 docs/sentry.md의 "보내는 데이터"를 먼저 읽는다.
 */
export const SENTRY_DATA_COLLECTION: SentryInitOptions["dataCollection"] = {
  userInfo: false,
  cookies: false,
  // Sentry가 브라우저·OS를 알아내는 User-Agent만 남긴다. Cookie·Authorization이 헤더에 있다.
  httpHeaders: { request: { allow: ["user-agent"] }, response: false },
  httpBodies: [],
  // 카카오 로그인 콜백의 ?code=처럼 값 자체가 비밀인 쿼리가 있다.
  urlQueryParams: false,
  stackFrameVariables: false,
  databaseQueryData: false,
  genAI: { inputs: false, outputs: false },
};

/** 개발 서버의 이벤트를 운영과 나눠 보려고 Sentry 화면의 environment 필터에 쓴다. */
export const SENTRY_ENVIRONMENT = process.env.NODE_ENV;

/** 서버에서 같은 오류를 다시 보내기까지 기다리는 시간(lib/sentry/throttle.ts). */
export const SENTRY_REPEAT_WINDOW_MS = 10 * 60_000;

/**
 * 성능 추적(트레이스)을 남길 요청의 비율. 무료 요금제의 월 한도를 넘지 않게 운영은 10%만 남긴다.
 * 오류 이벤트는 이 값과 상관없이 모두 보낸다.
 */
export const SENTRY_TRACES_SAMPLE_RATE =
  process.env.NODE_ENV === "development" ? 1.0 : 0.1;
