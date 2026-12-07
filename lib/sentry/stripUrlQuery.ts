import type { init } from "@sentry/nextjs";

type BeforeSendSpan = NonNullable<
  NonNullable<Parameters<typeof init>[0]>["beforeSendSpan"]
>;
type StreamedSpan = Parameters<BeforeSendSpan>[0];

// 주소 전체나 경로를 담는 span 속성. 쿼리를 지운다.
const URL_ATTRIBUTE_KEYS = ["http.target", "http.url", "url.full"];
// 쿼리만 담는 속성. 통째로 뺀다.
const QUERY_ATTRIBUTE_KEYS = ["url.query", "http.query"];

const stripQuery = (url: string) => url.split("?")[0];

/**
 * span을 보내기 전에 주소의 쿼리 문자열을 지운다(Sentry.init의 beforeSendSpan).
 *
 * dataCollection.urlQueryParams는 SDK가 모으는 값에만 적용되고, Next가 직접 만드는 요청 span의
 * http.target(예: "/auth/kakao/callback?code=…")에는 적용되지 않는다. 카카오 로그인 code처럼
 * 쿼리 값 자체가 비밀인 주소가 있어서 트레이스에서도 쿼리를 남기지 않는다.
 * DB 쿼리의 ? 자리표시자가 잘리지 않게 주소 속성만 고르고 span 이름은 건드리지 않는다.
 */
export function stripUrlQueryFromSpan(span: StreamedSpan): StreamedSpan {
  const attributes = span.attributes as Record<string, unknown>;

  for (const key of URL_ATTRIBUTE_KEYS) {
    const raw = attributes[key];
    if (typeof raw === "string") {
      attributes[key] = stripQuery(raw);
    } else if (
      typeof raw === "object" &&
      raw !== null &&
      "value" in raw &&
      typeof raw.value === "string"
    ) {
      attributes[key] = { ...raw, value: stripQuery(raw.value) };
    }
  }
  for (const key of QUERY_ATTRIBUTE_KEYS) {
    delete attributes[key];
  }
  return span;
}
