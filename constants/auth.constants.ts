// 액세스 토큰은 세션(RefreshToken)을 보지 않고 서명만 검사하므로, 로그아웃해도 최대 이 시간만큼은 통과한다.
// 탈퇴한 계정의 토큰은 getUserIdFromCookie가 사용자 행(deletedAt)을 보고 막는다.
export const ACCESS_TOKEN_TTL_SECONDS = 30 * 60;

// 리프레시 토큰은 갱신할 때 새로 발급하지 않는다. 로그인한 뒤 이 기간이 지나면 다시 로그인해야 한다.
export const REFRESH_TOKEN_TTL_SECONDS = 14 * 24 * 60 * 60;

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const REFRESH_TOKEN_COOKIE = "refreshToken";
