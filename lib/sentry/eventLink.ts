import * as Sentry from "@sentry/nextjs";

/**
 * 이벤트 ID로 Sentry 화면의 이슈 검색을 여는 주소. 조직 slug나 이벤트 ID가 없으면 null.
 * Sentry 문서에 이벤트 ID로 여는 주소 형식은 나와 있지 않다(이슈 검색에 이벤트 ID를 넣는 방식).
 * Sentry 화면 주소가 바뀌어 링크가 열리지 않으면 이 함수만 고친다.
 */
export function buildSentryEventUrl(
  org: string | undefined,
  eventId: string | undefined,
): string | null {
  if (!org || !eventId) return null;
  return `https://${org}.sentry.io/issues/?query=${eventId}`;
}

/**
 * Discord 메시지 끝에 방금 보낸 Sentry 이벤트를 여는 링크를 붙인다.
 * DSN이 없어 실제로 보내지 않았으면(captureException은 그래도 ID를 돌려준다) 링크 없이 그대로 둔다.
 * <>로 감싸 Discord가 링크 미리보기를 만들지 않게 한다.
 */
export function withSentryLink(
  message: string,
  eventId: string | undefined,
): string {
  if (!Sentry.getClient()?.getDsn()) return message;
  const url = buildSentryEventUrl(process.env.SENTRY_ORG, eventId);
  return url ? `${message}\nSentry: <${url}>` : message;
}
