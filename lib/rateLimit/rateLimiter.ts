/** windowMs 안에 max번까지 허용한다. */
export type RateRule = { readonly max: number; readonly windowMs: number };

export type RateLimitEntry = { rule: RateRule; key: string };

export type RateLimitResult =
  { ok: true } | { ok: false; retryAfterMs: number };

// 한동안 다시 오지 않은 키는 접근할 때 정리되지 않으므로 이 간격마다 전체를 훑어 지운다.
const SWEEP_INTERVAL_MS = 60_000;

/**
 * 메모리에 시각을 쌓는 슬라이딩 윈도 제한. 프로세스가 하나라는 전제이고 재시작하면 비워진다.
 * 키는 호출하는 쪽이 용도별 접두사(`login-ip:` 등)를 붙여 만든다.
 */
export function createRateLimiter(now: () => number = Date.now) {
  // 같은 키에 규칙이 여러 개면(1분에 1번, 1시간에 5번) 규칙마다 따로 센다. 규칙 객체가 아니라 값으로
  // 구분해야 같은 규칙을 다른 곳에서 새로 만들어 넘겨도 같은 칸을 센다.
  const buckets = new Map<string, { windowMs: number; hits: number[] }>();
  let lastSweepAt = now();

  const bucketKey = ({ rule, key }: RateLimitEntry) =>
    `${rule.max}/${rule.windowMs}:${key}`;

  /** 창이 지난 기록을 지우고 남은 기록을 돌려준다. 비면 칸째 지운다. */
  const liveHits = (id: string, at: number): number[] => {
    const bucket = buckets.get(id);
    if (!bucket) return [];
    bucket.hits = bucket.hits.filter((t) => t > at - bucket.windowMs);
    if (bucket.hits.length === 0) buckets.delete(id);
    return bucket.hits;
  };

  return {
    /**
     * 모든 항목이 허용될 때만 한꺼번에 기록한다. 하나라도 막히면 아무것도 기록하지 않고,
     * 막힌 항목 중 가장 오래 기다려야 하는 시간을 돌려준다.
     * 중간에 await가 없어 동시에 들어온 요청 사이에서도 원자적이다.
     */
    consume(entries: RateLimitEntry[]): RateLimitResult {
      const at = now();
      if (at - lastSweepAt >= SWEEP_INTERVAL_MS) {
        for (const id of buckets.keys()) liveHits(id, at);
        lastSweepAt = at;
      }

      let retryAfterMs: number | null = null;
      for (const entry of entries) {
        const hits = liveHits(bucketKey(entry), at);
        if (hits.length < entry.rule.max) continue;
        // 하나를 더 받으려면 개수가 max - 1로 줄어야 한다. 그때 빠지는 기록의 만료 시각까지 기다린다.
        const freedAt =
          hits[hits.length - entry.rule.max] + entry.rule.windowMs;
        retryAfterMs = Math.max(retryAfterMs ?? 0, freedAt - at);
      }
      if (retryAfterMs !== null) return { ok: false, retryAfterMs };

      for (const entry of entries) {
        const id = bucketKey(entry);
        const bucket = buckets.get(id);
        if (bucket) bucket.hits.push(at);
        else buckets.set(id, { windowMs: entry.rule.windowMs, hits: [at] });
      }
      return { ok: true };
    },

    /** 마지막 기록 하나를 되돌린다. 실패만 세는 제한에서 성공한 요청을 빼는 데 쓴다. */
    refund(rule: RateRule, key: string): void {
      const id = bucketKey({ rule, key });
      const bucket = buckets.get(id);
      if (!bucket) return;
      bucket.hits.pop();
      if (bucket.hits.length === 0) buckets.delete(id);
    },
  };
}

/** 앱 전체가 함께 쓰는 제한기. 모듈이 한 번만 로드되는 한 프로세스 안에서 하나다. */
export const rateLimiter = createRateLimiter();

/** 사용자에게 보일 남은 시간. 1분 미만은 초, 그 이상은 분으로 올림한다. */
export function waitText(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return seconds < 60 ? `${seconds}초` : `${Math.ceil(ms / 60_000)}분`;
}
