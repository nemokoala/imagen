/**
 * Sentry가 span·breadcrumb을 만들지 않을 나가는 요청인지(nativeNodeFetchIntegration의 ignoreOutgoingRequests).
 *
 * Discord 웹훅 주소는 경로(/api/webhooks/<id>/<token>)에 토큰이 있다. 쿼리가 아니라서
 * dataCollection.urlQueryParams로는 지워지지 않고, 그대로 두면 fetch span의 url.full·url.path에
 * 운영 웹훅 토큰이 실린다. 로그 전송이라 추적할 가치도 없으므로 계측에서 뺀다.
 */
export const isIgnoredOutgoingRequest = (url: string): boolean =>
  url.includes("/api/webhooks/");
