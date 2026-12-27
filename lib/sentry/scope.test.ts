import * as Sentry from "@sentry/nextjs";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { silentTransport } from "@/test/sentryTransport";
import { runOutsideRequestScope } from "./scope";

// 실제 SDK를 켜되 beforeSend에서 이벤트를 모으고 버려 밖으로 보내지 않는다.
const events: Sentry.ErrorEvent[] = [];

beforeAll(() => {
  Sentry.init({
    dsn: "http://test@127.0.0.1:1/1",
    transport: silentTransport,
    defaultIntegrations: false,
    beforeSend: (event) => {
      events.push(event);
      return null;
    },
  });
});
afterAll(async () => {
  await Sentry.close();
});
beforeEach(() => {
  events.length = 0;
});

// 요청(사용자 A) 안에서 타이머를 걸고, 타이머 안에서 오류를 보낸다. 워커의 wake()가 이렇게 돈다.
const captureFromTimerScheduledInRequest = (
  wrap: (fn: () => void) => void,
): Promise<Sentry.ErrorEvent> =>
  new Promise((resolve) => {
    Sentry.withIsolationScope(() => {
      Sentry.setUser({ id: "A" });
      Sentry.addBreadcrumb({ message: "A의 요청" });
      setTimeout(() =>
        wrap(() => {
          Sentry.captureException(new Error("작업 B 오류"), {
            user: { id: "B" },
          });
          setTimeout(() => resolve(events[0]), 0);
        }),
      );
    });
  });

describe("runOutsideRequestScope", () => {
  test("감싸지 않으면 요청에서 건 타이머가 그 요청의 breadcrumb를 물려받는다(재현)", async () => {
    const event = await captureFromTimerScheduledInRequest((fn) => fn());

    expect(event.breadcrumbs?.map((b) => b.message)).toContain("A의 요청");
  });

  test("감싸면 요청의 사용자·breadcrumb 없이 보낸다", async () => {
    const event = await captureFromTimerScheduledInRequest((fn) =>
      runOutsideRequestScope(fn),
    );

    expect(event.user).toEqual({ id: "B" });
    expect(event.breadcrumbs ?? []).toEqual([]);
  });

  test("감싸도 이벤트는 보낸다(클라이언트를 잃지 않는다)", async () => {
    runOutsideRequestScope(() => {
      Sentry.captureException(new Error("워커 오류"));
    });
    await new Promise((r) => setTimeout(r, 0));

    expect(events).toHaveLength(1);
  });
});
