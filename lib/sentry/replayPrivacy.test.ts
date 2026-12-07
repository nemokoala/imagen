import { describe, expect, test, vi } from "vitest";
import {
  createReplayUrlGuard,
  hasSensitiveQuery,
  stripUrlQueryFromRecordingEvent,
  stripUrlQueryFromReplayEvent,
} from "./replayPrivacy";

type RecordingEvent = Parameters<typeof stripUrlQueryFromRecordingEvent>[0];
const recording = (type: number, data: unknown) =>
  ({ type, data, timestamp: 1 }) as RecordingEvent;

describe("stripUrlQueryFromRecordingEvent", () => {
  // 카카오 로그인 콜백처럼 쿼리 값 자체가 비밀인 페이지가 있다.
  test("페이지 정보(Meta)의 href에서 쿼리를 지운다", () => {
    const event = stripUrlQueryFromRecordingEvent(
      recording(4, {
        href: "https://imagen.test/auth/kakao/callback?code=SECRET",
        width: 1280,
      }),
    );

    expect(event.data).toEqual({
      href: "https://imagen.test/auth/kakao/callback",
      width: 1280,
    });
  });

  test("Sentry 기록(페이지 이동·breadcrumb) 안의 주소도 지운다", () => {
    const event = stripUrlQueryFromRecordingEvent(
      recording(5, {
        tag: "performanceSpan",
        payload: {
          op: "navigation.push",
          description: "https://imagen.test/generate?code=SECRET",
          data: { from: "/auth/verify-email?token=SECRET", to: "/explore" },
        },
      }),
    );

    expect(event.data).toEqual({
      tag: "performanceSpan",
      payload: {
        op: "navigation.push",
        description: "https://imagen.test/generate",
        data: { from: "/auth/verify-email", to: "/explore" },
      },
    });
  });

  test("주소가 아닌 글자는 ?가 있어도 그대로 둔다", () => {
    const event = stripUrlQueryFromRecordingEvent(
      recording(5, {
        tag: "breadcrumb",
        payload: { message: "다시 할까요? 네" },
      }),
    );

    expect(event.data).toEqual({
      tag: "breadcrumb",
      payload: { message: "다시 할까요? 네" },
    });
  });

  // DOM 스냅샷은 크고, 글자는 이미 가려져 있다. 매번 훑지 않는다.
  test("DOM 스냅샷·변경분은 건드리지 않는다", () => {
    const snapshot = recording(2, { node: { href: "/a?code=SECRET" } });

    expect(stripUrlQueryFromRecordingEvent(snapshot)).toBe(snapshot);
  });
});

describe("stripUrlQueryFromReplayEvent", () => {
  test("리플레이의 방문 주소 목록에서 쿼리를 지운다", () => {
    const event = stripUrlQueryFromReplayEvent({
      type: "replay_event",
      urls: ["https://imagen.test/auth/kakao/callback?code=SECRET", "/explore"],
    });

    expect(event).toEqual({
      type: "replay_event",
      urls: ["https://imagen.test/auth/kakao/callback", "/explore"],
    });
  });

  test("다른 이벤트는 그대로 돌려준다", () => {
    const event = { message: "x", urls: ["/a?code=SECRET"] };

    expect(stripUrlQueryFromReplayEvent(event)).toBe(event);
  });
});

describe("hasSensitiveQuery", () => {
  test.each([
    "/auth/verify-email?token=SECRET",
    "/auth/verify-email?email=a%40b.c&sent=1",
    "https://imagen.test/auth/kakao/callback?code=SECRET",
  ])("%s는 민감한 쿼리가 있다", (url) => {
    expect(hasSensitiveQuery(url)).toBe(true);
  });

  test.each(["/explore?page=2&ratio=1:1", "/generate", "https://imagen.test/"])(
    "%s는 민감한 쿼리가 없다",
    (url) => {
      expect(hasSensitiveQuery(url)).toBe(false);
    },
  );
});

describe("createReplayUrlGuard", () => {
  test("민감한 주소를 지나가기 전에는 리플레이를 올린다", () => {
    const guard = createReplayUrlGuard(() => {});
    guard.note("/explore?page=2");

    expect(guard.allowsReplay()).toBe(true);
  });

  // 녹화 안의 페이지 정보(href)는 SDK가 고칠 수 있는 지점이 없어서, 지나간 뒤에는 올리지 않는다.
  test("민감한 주소를 지나가면 그 뒤로는 올리지 않고 녹화를 한 번 멈춘다", () => {
    const stopReplay = vi.fn();
    const guard = createReplayUrlGuard(stopReplay);
    guard.note("/auth/verify-email?email=a%40b.c&sent=1");
    guard.note("/explore");
    guard.note("/auth/verify-email?token=SECRET");

    expect(guard.allowsReplay()).toBe(false);
    expect(stopReplay).toHaveBeenCalledOnce();
  });
});
