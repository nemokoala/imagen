import type { ErrorEvent } from "@sentry/nextjs";

// 기억해 둘 오류 종류의 최대 개수. 넘으면 기간이 지난 것부터 지운다.
const MAX_KEYS = 500;

// 같은 오류인지 가르는 열쇠. 마지막 예외(실제로 던져진 오류)의 종류와 메시지, 없으면 메시지 이벤트의 메시지.
const eventKey = (event: ErrorEvent): string | undefined => {
  const values = event.exception?.values;
  const last = values?.[values.length - 1];
  if (last) return `${last.type}: ${last.value}`;
  return event.message;
};

/**
 * 같은 오류는 windowMs 안에 한 번만 보내는 beforeSend(서버 Sentry.init)를 만든다.
 *
 * 외부 서비스가 안 될 때(프롬프트 필터 503, 집 AI 서버가 꺼져 Ollama 연결 실패 500)나 모든 요청에서
 * 터지는 버그는 요청마다 같은 오류를 낸다. 다 보내면 무료 요금제의 월 오류 한도(5천 건)를 금방 써서
 * 정작 다른 오류가 들어가지 않는다. 이슈 하나면 원인을 보기에 충분하고, 발생 횟수는 Discord에서 본다.
 * SDK의 dedupeIntegration은 바로 앞 이벤트와 같을 때만 거르므로 다른 요청이 섞이면 막지 못한다.
 * 기억은 프로세스 안에만 둔다(운영은 PM2 프로세스 하나).
 */
export function createRepeatedEventThrottle(
  windowMs: number,
  now: () => number = Date.now,
) {
  const lastSentAt = new Map<string, number>();

  return (event: ErrorEvent): ErrorEvent | null => {
    const key = eventKey(event);
    if (key === undefined) return event;

    const at = now();
    const previous = lastSentAt.get(key);
    if (previous !== undefined && at - previous < windowMs) return null;

    if (lastSentAt.size >= MAX_KEYS) {
      for (const [k, sentAt] of lastSentAt) {
        if (at - sentAt >= windowMs) lastSentAt.delete(k);
      }
      // 기간 안의 오류만 500개 넘게 쌓였으면(메시지에 ID가 섞인 오류 등) 가장 먼저 넣은 것을 지운다.
      if (lastSentAt.size >= MAX_KEYS) {
        lastSentAt.delete(lastSentAt.keys().next().value!);
      }
    }
    lastSentAt.delete(key);
    lastSentAt.set(key, at);
    return event;
  };
}
