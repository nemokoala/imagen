import { describe, expect, test } from "vitest";
import { buildSentryEventUrl } from "./eventLink";

describe("buildSentryEventUrl", () => {
  test("조직 slug와 이벤트 ID로 이슈 검색 주소를 만든다", () => {
    expect(buildSentryEventUrl("my-org", "0123abcd")).toBe(
      "https://my-org.sentry.io/issues/?query=0123abcd",
    );
  });

  test.each([
    [undefined, "0123abcd"],
    ["", "0123abcd"],
    ["my-org", undefined],
  ])("조직(%s)이나 이벤트 ID(%s)가 없으면 null", (org, eventId) => {
    expect(buildSentryEventUrl(org, eventId)).toBeNull();
  });
});
