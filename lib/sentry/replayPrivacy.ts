import type { replayIntegration } from "@sentry/nextjs";

type ReplayOptions = NonNullable<Parameters<typeof replayIntegration>[0]>;
type RecordingEvent = Parameters<
  NonNullable<ReplayOptions["beforeAddRecordingEvent"]>
>[0];

// Sentry가 녹화에 넣는 기록(페이지 이동·요청·breadcrumb)의 rrweb 이벤트 종류.
// SDK(@sentry/replay 11)는 이 종류에만 beforeAddRecordingEvent를 부른다. 페이지 정보(Meta, 4)의 href는
// 여기를 거치지 않아 지울 수 없으므로 createReplayUrlGuard가 막는다.
const CUSTOM_EVENT = 5;

// "https://…?…" 또는 "/…?…"처럼 생긴 주소. 공백이 있으면 문장으로 보고 건드리지 않는다.
const URL_WITH_QUERY = /^(https?:\/\/|\/)\S*\?/;

const stripQuery = (value: string) =>
  URL_WITH_QUERY.test(value) ? value.split("?")[0] : value;

function stripQueryDeep(value: unknown): unknown {
  if (typeof value === "string") return stripQuery(value);
  if (Array.isArray(value)) return value.map(stripQueryDeep);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, stripQueryDeep(item)]),
    );
  }
  return value;
}

/**
 * 리플레이 녹화에 넣기 전에 주소의 쿼리를 지운다(replayIntegration의 beforeAddRecordingEvent).
 *
 * 리플레이가 남기는 페이지 이동·요청 기록에는 dataCollection.urlQueryParams가 적용되지 않는다.
 * 메일 인증(?token=)처럼 쿼리 값이 비밀인 페이지가 있어서, 서버 span(stripUrlQuery.ts)과 같게 주소의 쿼리를 지운다.
 */
export function stripUrlQueryFromRecordingEvent(
  event: RecordingEvent,
): RecordingEvent {
  const type: number = event.type;
  if (type !== CUSTOM_EVENT) return event;
  return { ...event, data: stripQueryDeep(event.data) } as RecordingEvent;
}

/**
 * 리플레이 이벤트의 방문 주소 목록(urls)에서 쿼리를 지운다. 리플레이 이벤트는 beforeSend를 거치지 않고
 * 이벤트 프로세서만 거치므로 브라우저 init의 integrations에 processEvent로 단다.
 */
export function stripUrlQueryFromReplayEvent<T>(event: T): T {
  const replay = event as { type?: unknown; urls?: unknown };
  if (replay.type !== "replay_event" || !Array.isArray(replay.urls)) {
    return event;
  }
  return {
    ...event,
    urls: replay.urls.map((url) =>
      typeof url === "string" ? url.split("?")[0] : url,
    ),
  };
}

// 값이 비밀이거나 개인정보인 쿼리 키. 메일 인증 토큰(?token=), 가입·로그인 뒤 인증 안내 페이지의
// 이메일(?email=), 카카오·Google 로그인 code(지금은 API 라우트만 받지만 페이지로 옮겨질 때를 대비한다).
const SENSITIVE_QUERY_KEYS = ["token", "email", "code"];

export function hasSensitiveQuery(url: string): boolean {
  try {
    const { searchParams } = new URL(url, "http://localhost");
    return SENSITIVE_QUERY_KEYS.some((key) => searchParams.has(key));
  } catch {
    return false;
  }
}

/**
 * 민감한 쿼리가 붙은 주소를 지나간 문서에서는 리플레이를 올리지 않는다.
 *
 * 녹화 안의 페이지 정보(rrweb Meta 이벤트의 href)는 beforeAddRecordingEvent를 거치지 않아
 * 쿼리를 지울 수 없다. 그래서 그런 주소를 한 번이라도 지나가면
 * - 오류가 나도 모아 둔 리플레이를 올리지 않고(beforeErrorSampling),
 * - 이미 오류로 녹화를 이어 가는 중이면 그 자리에서 멈춘다(stopReplay, 버퍼는 올리지 않고 버린다).
 * 새로 고치거나 다른 페이지로 새로 들어오면 문서가 바뀌어 다시 켜진다.
 */
export function createReplayUrlGuard(stopReplay: () => void) {
  let visitedSensitiveUrl = false;
  return {
    note(url: string) {
      if (visitedSensitiveUrl || !hasSensitiveQuery(url)) return;
      visitedSensitiveUrl = true;
      stopReplay();
    },
    allowsReplay: () => !visitedSensitiveUrl,
  };
}
