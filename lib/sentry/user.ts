import * as Sentry from "@sentry/nextjs";

/**
 * 이후 Sentry 이벤트에 붙일 사용자를 정한다. 숫자 ID만 보낸다.
 * 이메일·닉네임은 보내지 않는다. ID만 있으면 이슈마다 영향받은 사용자 수를 세고,
 * 문의한 사용자의 오류를 찾을 수 있다. 자세한 정보는 ID로 DB에서 본다.
 * 서버에서는 요청마다 따로 잡히는 범위(isolation scope)에 붙으므로 다른 요청과 섞이지 않는다.
 */
export function identifySentryUser(userId: number | null | undefined): void {
  Sentry.setUser(userId ? { id: String(userId) } : null);
}
