// 액세스 토큰은 세션(RefreshToken)을 보지 않고 서명만 검사하므로, 로그아웃해도 최대 이 시간만큼은 통과한다.
// 탈퇴한 계정의 토큰은 getUserIdFromCookie가 사용자 행(deletedAt)을 보고 막는다.
export const ACCESS_TOKEN_TTL_SECONDS = 30 * 60;

// 리프레시 토큰은 갱신할 때 새로 발급하지 않는다. 로그인한 뒤 이 기간이 지나면 다시 로그인해야 한다.
export const REFRESH_TOKEN_TTL_SECONDS = 14 * 24 * 60 * 60;

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

// 소셜(카카오·Google)로 처음 들어온 사람의 프로필을 약관 동의 화면에서 가입을 마칠 때까지 들고 있는 쿠키
// (socialSignupService). 각 콜백이 굽고 가입 API에서만 읽으므로 그 경로에만 싣는다.
export const SOCIAL_SIGNUP_COOKIE = "socialSignup";
export const SOCIAL_SIGNUP_COOKIE_PATH = "/api/auth/social";
// 쿠키에 담는 JWT의 type. 액세스 토큰(type: "access")과 같은 비밀 키로 서명하므로 type으로 서로 통과하지 못하게 한다.
export const SOCIAL_SIGNUP_TOKEN_TYPE = "social-signup";
// 약관을 읽고 동의하기에 넉넉한 시간. 지나면 소셜 로그인부터 다시 한다.
export const SOCIAL_SIGNUP_TTL_SECONDS = 30 * 60;
// 콜백이 처음 온 소셜 계정을 보내는 약관 동의 화면. 언어 접두사 없이 보내면 프록시가 /ko·/en을 붙인다.
export const SOCIAL_CONSENT_PATH = "/auth/social/consent";

/** 인증 쿠키(두 토큰, 신뢰 브라우저 쿠키)에 함께 쓰는 속성. */
export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
};

/**
 * 구글 로그인을 시작한 브라우저를 콜백에서 알아보는 state 쿠키. 시작 라우트가 굽고 콜백이 비교한 뒤 지운다.
 * 콜백(/api/auth/google/callback)에만 실리게 경로를 좁힌다. Google에서 돌아오는 이동은 최상위 GET이라
 * SameSite=Lax 쿠키가 실린다. 동의 화면에서 오래 머물러도 될 만큼만 산다.
 */
export const GOOGLE_OAUTH_STATE_COOKIE = "googleOAuthState";
export const GOOGLE_OAUTH_STATE_COOKIE_PATH = "/api/auth/google";
export const GOOGLE_OAUTH_STATE_TTL_SECONDS = 10 * 60;

/**
 * 이 브라우저에서 로그인했던 계정 목록을 담은 쿠키. 로그인 쿠키가 아니다. 비밀번호를 틀렸을 때
 * 어느 칸에 셀지만 정하므로 로그아웃해도 지우지 않는다. API 요청(/api)에만 실리고 페이지 요청에는 실리지 않는다.
 */
export const TRUSTED_BROWSER_COOKIE = "trustedBrowser";
export const TRUSTED_BROWSER_COOKIE_PATH = "/api";
// 로그인·토큰 갱신 때마다 이 기간으로 다시 굽는다. 반년 동안 오지 않은 브라우저는 처음 보는 브라우저가 된다.
export const TRUSTED_BROWSER_TTL_SECONDS = 180 * 24 * 60 * 60;
// 공용 PC에서 쿠키가 끝없이 커지지 않게, 가장 최근에 로그인한 계정 몇 개만 기억한다.
export const TRUSTED_BROWSER_MAX_ACCOUNTS = 5;

const MINUTE_MS = 60_000;

/**
 * 비밀번호 추측과 메일 발송을 막는 시도 제한. 어디에 세는지가 규칙마다 다르다.
 * - DB(LoginAttempt): 계정 잠금은 보안 기록이라 배포·재시작에도 남아야 한다. 계정마다 칸이 둘이다.
 *   이 계정으로 인증한 증거가 있는 요청(로그인했던 브라우저, 탈퇴 확인)은 신뢰 칸, 나머지는 익명 칸에 센다.
 * - 메모리(rateLimiter): IP 제한과 재발송 간격은 잠깐 막는 용도라 재시작 때 비워져도 된다.
 */
export const AUTH_ATTEMPT_LIMITS = {
  // 칸마다 15분에 5번 틀리면 그 칸만 15분 막는다. 사람이 오타로 넘기기 어려운 수다.
  // 이메일만 아는 사람은 익명 칸에만 쓸 수 있어, 진짜 주인이 쓰는 신뢰 칸을 잠그지 못한다.
  passwordFailuresPerLane: { max: 5, windowMs: 15 * MINUTE_MS },
  // 한 IP가 여러 계정을 돌아가며 시도하는 것을 막는다. 공유기·회사망 뒤 여러 사람을 생각해 계정 한도보다 넉넉히 둔다.
  loginFailuresPerIp: { max: 20, windowMs: 15 * MINUTE_MS },
  // 인증 메일은 연달아 누르는 것만 막고(1분), 한 시간에 몇 통 이상은 보내지 않는다.
  resendPerAccount: [
    { max: 1, windowMs: MINUTE_MS },
    { max: 5, windowMs: 60 * MINUTE_MS },
  ],
  // 한 IP가 여러 주소로 메일을 보내게 하는 것을 막는다.
  resendPerIp: { max: 10, windowMs: 60 * MINUTE_MS },
  // 가입마다 인증 메일이 나가고 409로 가입 여부가 드러난다. 공유망 뒤 여러 사람과 닉네임 중복 재시도를 생각해 재발송 IP 한도와 같게 둔다.
  registerPerIp: { max: 10, windowMs: 60 * MINUTE_MS },
} as const;
