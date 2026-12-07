import type { ErrorEvent } from "@sentry/nextjs";
import { describe, expect, test } from "vitest";
import { createRepeatedEventThrottle } from "./throttle";

const errorEvent = (type: string, value: string) =>
  ({ exception: { values: [{ type, value }] } }) as ErrorEvent;

const WINDOW_MS = 10 * 60_000;

// 시간을 직접 넣어 시험한다.
const throttleAt = () => {
  let now = 0;
  const beforeSend = createRepeatedEventThrottle(WINDOW_MS, () => now);
  return {
    send: (event: ErrorEvent) => beforeSend(event),
    advance: (ms: number) => {
      now += ms;
    },
  };
};

describe("createRepeatedEventThrottle", () => {
  // 외부 서비스 장애(프롬프트 필터 503, 집 AI 서버 꺼짐 500)는 요청마다 같은 오류를 낸다.
  // 다 보내면 무료 요금제의 월 오류 한도(5천 건)를 금방 쓴다.
  test("같은 오류는 10분 안에 한 번만 보낸다", () => {
    const t = throttleAt();
    const event = errorEvent("ApiError", "프롬프트 필터를 사용할 수 없습니다.");

    expect(t.send(event)).toBe(event);
    t.advance(WINDOW_MS - 1);
    expect(
      t.send(errorEvent("ApiError", "프롬프트 필터를 사용할 수 없습니다.")),
    ).toBeNull();
  });

  test("10분이 지나면 다시 보낸다", () => {
    const t = throttleAt();
    t.send(errorEvent("ApiError", "x"));
    t.advance(WINDOW_MS);

    expect(t.send(errorEvent("ApiError", "x"))).not.toBeNull();
  });

  test.each([
    ["종류가 다르면", errorEvent("TypeError", "x")],
    ["메시지가 다르면", errorEvent("ApiError", "y")],
  ])("%s 따로 보낸다", (_, other) => {
    const t = throttleAt();
    t.send(errorEvent("ApiError", "x"));

    expect(t.send(other)).toBe(other);
  });

  // 메시지에 ID가 섞인 오류처럼 서로 다른 오류가 끝없이 나도 기억이 늘어나지 않게 한다.
  test("기억한 오류가 500개를 넘으면 가장 오래된 것부터 잊는다", () => {
    const t = throttleAt();
    for (let i = 0; i < 500; i++) t.send(errorEvent("Error", `#${i}`));

    // 501번째를 넣으면 #0을 잊으므로 #0은 다시 보낸다(그때 #1을 잊는다). #2는 아직 거른다.
    t.send(errorEvent("Error", "#500"));
    expect(t.send(errorEvent("Error", "#0"))).not.toBeNull();
    expect(t.send(errorEvent("Error", "#2"))).toBeNull();
  });

  test("예외가 없는 메시지 이벤트는 메시지로 가린다", () => {
    const t = throttleAt();
    t.send({ message: "작업 정리 실패" } as ErrorEvent);

    expect(t.send({ message: "작업 정리 실패" } as ErrorEvent)).toBeNull();
    expect(t.send({ message: "다른 메시지" } as ErrorEvent)).not.toBeNull();
  });
});
