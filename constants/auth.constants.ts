// 액세스 토큰은 세션(RefreshToken)을 보지 않고 서명만 검사하므로, 로그아웃해도 최대 이 시간만큼은 통과한다.
// 탈퇴한 계정의 토큰은 getUserIdFromCookie가 사용자 행(deletedAt)을 보고 막는다.
export const ACCESS_TOKEN_TTL_SECONDS = 30 * 60;

// 리프레시 토큰은 갱신할 때 새로 발급하지 않는다. 로그인한 뒤 이 기간이 지나면 다시 로그인해야 한다.
export const REFRESH_TOKEN_TTL_SECONDS = 14 * 24 * 60 * 60;

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";

const MINUTE_MS = 60_000;

/**
 * 비밀번호 추측과 메일 발송을 막는 시도 제한. 어디에 세는지가 규칙마다 다르다.
 * - DB(LoginAttempt): 계정 잠금은 보안 기록이라 배포·재시작에도 남아야 한다. 로그인과 탈퇴 확인이 같은 비밀번호를
 *   물으므로 둘의 실패를 합쳐 센다.
 * - 메모리(rateLimiter): IP 제한과 재발송 간격은 잠깐 막는 용도라 재시작 때 비워져도 된다.
 */
export const AUTH_ATTEMPT_LIMITS = {
  // 계정마다 15분에 5번 틀리면 15분 막는다. 사람이 오타로 넘기기 어려운 수다.
  passwordFailuresPerAccount: { max: 5, windowMs: 15 * MINUTE_MS },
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
