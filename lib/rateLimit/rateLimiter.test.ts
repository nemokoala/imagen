import { describe, expect, test } from "vitest";
import { createRateLimiter, waitText, type RateRule } from "./rateLimiter";

const MINUTE = 60_000;

function setup() {
  let clock = 1_000_000;
  const limiter = createRateLimiter(() => clock);
  return {
    limiter,
    advance: (ms: number) => {
      clock += ms;
    },
  };
}

const threePerMinute: RateRule = { max: 3, windowMs: MINUTE };

describe("createRateLimiter", () => {
  test("창 안에서 max번까지 허용하고 그다음은 막는다", () => {
    const { limiter, advance } = setup();
    const entry = { rule: threePerMinute, key: "k" };

    expect(limiter.consume([entry])).toEqual({ ok: true });
    advance(10_000);
    expect(limiter.consume([entry])).toEqual({ ok: true });
    advance(10_000);
    expect(limiter.consume([entry])).toEqual({ ok: true });
    advance(5_000);

    // 첫 기록(25초 전)이 창에서 빠질 때까지 35초 남았다.
    expect(limiter.consume([entry])).toEqual({
      ok: false,
      retryAfterMs: 35_000,
    });
  });

  test("막힌 요청은 기록되지 않고, 창이 지나면 다시 허용한다", () => {
    const { limiter, advance } = setup();
    const entry = { rule: { max: 1, windowMs: MINUTE }, key: "k" };

    expect(limiter.consume([entry]).ok).toBe(true);
    advance(30_000);
    expect(limiter.consume([entry])).toEqual({
      ok: false,
      retryAfterMs: 30_000,
    });
    // 막힌 요청이 기록됐다면 남은 시간이 다시 1분으로 늘었을 것이다.
    advance(30_000);
    expect(limiter.consume([entry]).ok).toBe(true);
  });

  test("키가 다르면 따로 센다", () => {
    const { limiter } = setup();
    const rule = { max: 1, windowMs: MINUTE };

    expect(limiter.consume([{ rule, key: "a" }]).ok).toBe(true);
    expect(limiter.consume([{ rule, key: "b" }]).ok).toBe(true);
    expect(limiter.consume([{ rule, key: "a" }]).ok).toBe(false);
  });

  test("같은 값의 규칙은 객체가 달라도 같은 칸을 센다", () => {
    const { limiter } = setup();

    expect(
      limiter.consume([{ rule: { max: 1, windowMs: MINUTE }, key: "k" }]).ok,
    ).toBe(true);
    expect(
      limiter.consume([{ rule: { max: 1, windowMs: MINUTE }, key: "k" }]).ok,
    ).toBe(false);
  });

  test("하나라도 막히면 아무것도 기록하지 않는다", () => {
    const { limiter } = setup();
    const roomy = { rule: { max: 1, windowMs: MINUTE }, key: "roomy" };
    const full = { rule: { max: 1, windowMs: MINUTE }, key: "full" };
    limiter.consume([full]);

    expect(limiter.consume([roomy, full]).ok).toBe(false);
    expect(limiter.consume([roomy]).ok).toBe(true);
  });

  // 인증 메일 재발송처럼 같은 키에 짧은 창과 긴 창을 함께 건다.
  test("같은 키에 규칙이 여럿이면 각각 세고, 가장 오래 기다릴 시간을 알려 준다", () => {
    const { limiter, advance } = setup();
    const rules: RateRule[] = [
      { max: 1, windowMs: MINUTE },
      { max: 3, windowMs: 60 * MINUTE },
    ];
    const entries = rules.map((rule) => ({ rule, key: "user:1" }));

    expect(limiter.consume(entries).ok).toBe(true);
    advance(30_000);
    expect(limiter.consume(entries)).toEqual({
      ok: false,
      retryAfterMs: 30_000,
    });

    advance(30_000);
    expect(limiter.consume(entries).ok).toBe(true);
    advance(MINUTE);
    expect(limiter.consume(entries).ok).toBe(true);
    advance(MINUTE);

    // 1분 창은 비었지만 1시간 창이 3번으로 찼다. 첫 기록이 빠지려면 57분 남았다.
    expect(limiter.consume(entries)).toEqual({
      ok: false,
      retryAfterMs: 57 * MINUTE,
    });
  });

  // 짧은 창만 보고 30초라고 알려 주면, 30초 뒤에 다시 눌러도 긴 창에 또 막힌다.
  test("두 규칙이 함께 막으면 순서와 상관없이 더 긴 대기 시간을 알려 준다", () => {
    const { limiter, advance } = setup();
    const rules: RateRule[] = [
      { max: 3, windowMs: 60 * MINUTE },
      { max: 1, windowMs: MINUTE },
    ];
    const entries = rules.map((rule) => ({ rule, key: "user:1" }));
    limiter.consume(entries);
    advance(MINUTE);
    limiter.consume(entries);
    advance(MINUTE);
    limiter.consume(entries);
    advance(30_000);

    expect(limiter.consume(entries)).toEqual({
      ok: false,
      retryAfterMs: 60 * MINUTE - (2 * MINUTE + 30_000),
    });
  });

  test("refund는 기록 하나를 되돌린다", () => {
    const { limiter } = setup();
    const entry = { rule: { max: 2, windowMs: MINUTE }, key: "k" };
    limiter.consume([entry]);
    limiter.consume([entry]);

    limiter.refund(entry.rule, entry.key);

    expect(limiter.consume([entry]).ok).toBe(true);
    expect(limiter.consume([entry]).ok).toBe(false);
  });

  test("기록이 없는 키를 refund해도 다음 기록에 영향이 없다", () => {
    const { limiter } = setup();
    const entry = { rule: { max: 1, windowMs: MINUTE }, key: "k" };

    limiter.refund(entry.rule, entry.key);

    expect(limiter.consume([entry]).ok).toBe(true);
    expect(limiter.consume([entry]).ok).toBe(false);
  });
});

describe("waitText", () => {
  test.each([
    [1, "1초"],
    [30_000, "30초"],
    [59_000, "59초"],
    [59_001, "1분"],
    [60_000, "1분"],
    [60_001, "2분"],
    [15 * MINUTE, "15분"],
  ])("%ims는 %s", (ms, expected) => {
    expect(waitText(ms)).toBe(expected);
  });
});
