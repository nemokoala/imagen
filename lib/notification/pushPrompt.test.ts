import { describe, expect, test } from "vitest";
import {
  parseDismissedAt,
  shouldOfferPushPrompt,
  type PushPromptInput,
} from "./pushPrompt";

const DAY = 24 * 60 * 60 * 1000;
const NOW = new Date("2026-12-09T12:00:00+09:00").getTime();

// 모든 조건을 만족해 물어도 되는 기본 입력. 각 테스트는 조건 하나만 바꾼다.
const base: PushPromptInput = {
  permission: "default",
  isLoggedIn: true,
  trigger: "localGeneration",
  lastDismissedAt: null,
  now: NOW,
};

describe("shouldOfferPushPrompt", () => {
  test("권한을 아직 묻지 않았고, 로그인했고, 로컬 모델이고, 거절 기록이 없으면 묻는다", () => {
    expect(shouldOfferPushPrompt(base)).toBe(true);
  });

  test("최상위 댓글을 달았을 때도 묻는다", () => {
    expect(shouldOfferPushPrompt({ ...base, trigger: "comment" })).toBe(true);
  });

  test("댓글이어도 이미 답한 권한이나 비로그인이면 묻지 않는다", () => {
    expect(
      shouldOfferPushPrompt({
        ...base,
        trigger: "comment",
        permission: "granted",
      }),
    ).toBe(false);
    expect(
      shouldOfferPushPrompt({ ...base, trigger: "comment", isLoggedIn: false }),
    ).toBe(false);
  });

  test("댓글에서 [나중에]를 누른 지 7일이 안 됐으면 묻지 않는다", () => {
    expect(
      shouldOfferPushPrompt({
        ...base,
        trigger: "comment",
        lastDismissedAt: NOW - DAY,
      }),
    ).toBe(false);
  });

  test("이미 허용했으면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, permission: "granted" })).toBe(
      false,
    );
  });

  test("이미 차단했으면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, permission: "denied" })).toBe(
      false,
    );
  });

  test("웹 푸시를 지원하지 않는 브라우저면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, permission: null })).toBe(false);
  });

  test("로그인하지 않았으면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, isLoggedIn: false })).toBe(false);
  });

  test("클라우드 모델이면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, trigger: "cloudGeneration" })).toBe(
      false,
    );
  });

  test("[나중에]를 누른 지 7일이 안 됐으면 묻지 않는다", () => {
    expect(shouldOfferPushPrompt({ ...base, lastDismissedAt: NOW - DAY })).toBe(
      false,
    );
    expect(
      shouldOfferPushPrompt({ ...base, lastDismissedAt: NOW - 7 * DAY + 1 }),
    ).toBe(false);
  });

  test("[나중에]를 누른 지 7일이 지나면 다시 묻는다", () => {
    expect(
      shouldOfferPushPrompt({ ...base, lastDismissedAt: NOW - 7 * DAY }),
    ).toBe(true);
    expect(
      shouldOfferPushPrompt({ ...base, lastDismissedAt: NOW - 30 * DAY }),
    ).toBe(true);
  });

  test("거절 시각이 지금보다 뒤면(시계가 되돌려짐) 기록이 없는 것으로 본다", () => {
    expect(shouldOfferPushPrompt({ ...base, lastDismissedAt: NOW + DAY })).toBe(
      true,
    );
  });

  test("7일이 지났어도 다른 조건이 막으면 묻지 않는다", () => {
    expect(
      shouldOfferPushPrompt({
        ...base,
        lastDismissedAt: NOW - 30 * DAY,
        permission: "denied",
      }),
    ).toBe(false);
  });
});

describe("parseDismissedAt", () => {
  test("저장된 시각 문자열을 숫자로 읽는다", () => {
    expect(parseDismissedAt(String(NOW))).toBe(NOW);
  });

  test("값이 없거나 비어 있으면 null", () => {
    expect(parseDismissedAt(null)).toBeNull();
    expect(parseDismissedAt("")).toBeNull();
    expect(parseDismissedAt("   ")).toBeNull();
  });

  test("숫자가 아니거나 0 이하면 null", () => {
    expect(parseDismissedAt("abc")).toBeNull();
    expect(parseDismissedAt("NaN")).toBeNull();
    expect(parseDismissedAt("Infinity")).toBeNull();
    expect(parseDismissedAt("0")).toBeNull();
    expect(parseDismissedAt("-5")).toBeNull();
  });
});
