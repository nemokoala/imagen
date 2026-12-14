import { describe, expect, test } from "vitest";
import {
  EMPTY_SIGNUP_CONSENT,
  hasRequiredConsent,
  isAllConsentChecked,
  nextEmailNoticeAgreedAt,
  readSignupConsent,
  setAllConsent,
  type SignupConsent,
} from "./consent";

const REQUIRED_ONLY: SignupConsent = {
  ageConfirmed: true,
  termsAgreed: true,
  privacyAgreed: true,
  emailNotice: false,
};

describe("readSignupConsent — 요청 본문의 동의 값", () => {
  test("필수 셋이 true면 가입할 수 있고, 선택 항목은 보낸 대로 읽는다", () => {
    expect(readSignupConsent(REQUIRED_ONLY)).toEqual({ emailNotice: false });
    expect(readSignupConsent({ ...REQUIRED_ONLY, emailNotice: true })).toEqual({
      emailNotice: true,
    });
  });

  test.each(["ageConfirmed", "termsAgreed", "privacyAgreed"] as const)(
    "필수 항목 %s가 false거나 빠지면 null이다",
    (key) => {
      expect(readSignupConsent({ ...REQUIRED_ONLY, [key]: false })).toBeNull();
      const withoutKey: Record<string, unknown> = { ...REQUIRED_ONLY };
      delete withoutKey[key];
      expect(readSignupConsent(withoutKey)).toBeNull();
    },
  );

  test('true가 아닌 값("true" 문자열, 1)은 동의로 보지 않는다', () => {
    expect(
      readSignupConsent({ ...REQUIRED_ONLY, termsAgreed: "true" }),
    ).toBeNull();
    expect(
      readSignupConsent({ ...REQUIRED_ONLY, privacyAgreed: 1 }),
    ).toBeNull();
    expect(
      readSignupConsent({ ...REQUIRED_ONLY, emailNotice: "true" }),
    ).toEqual({ emailNotice: false });
  });

  test("동의 값이 없거나 객체가 아니면 null이다", () => {
    expect(readSignupConsent(undefined)).toBeNull();
    expect(readSignupConsent(null)).toBeNull();
    expect(readSignupConsent(true)).toBeNull();
    expect(readSignupConsent("all")).toBeNull();
  });
});

describe("hasRequiredConsent", () => {
  test("필수 셋이 모두 켜져야 true다. 선택 항목은 보지 않는다", () => {
    expect(hasRequiredConsent(REQUIRED_ONLY)).toBe(true);
    expect(hasRequiredConsent(EMPTY_SIGNUP_CONSENT)).toBe(false);
    expect(
      hasRequiredConsent({ ...EMPTY_SIGNUP_CONSENT, emailNotice: true }),
    ).toBe(false);
    expect(hasRequiredConsent({ ...REQUIRED_ONLY, ageConfirmed: false })).toBe(
      false,
    );
  });
});

describe("전체 동의", () => {
  test("메일 항목이 보이면 선택 항목까지 켜야 전체 동의가 켜진다", () => {
    expect(isAllConsentChecked(REQUIRED_ONLY, true)).toBe(false);
    expect(
      isAllConsentChecked({ ...REQUIRED_ONLY, emailNotice: true }, true),
    ).toBe(true);
  });

  test("메일 항목이 없으면 필수 셋만 켜도 전체 동의가 켜진다", () => {
    expect(isAllConsentChecked(REQUIRED_ONLY, false)).toBe(true);
  });

  test("전체 동의를 켜면 보이는 항목을 모두 켜고, 끄면 모두 끈다", () => {
    expect(setAllConsent(true, true)).toEqual({
      ...REQUIRED_ONLY,
      emailNotice: true,
    });
    expect(setAllConsent(false, true)).toEqual(EMPTY_SIGNUP_CONSENT);
  });

  test("메일 항목이 없으면 전체 동의를 켜도 메일 수신은 켜지 않는다", () => {
    expect(setAllConsent(true, false)).toEqual(REQUIRED_ONLY);
  });
});

describe("nextEmailNoticeAgreedAt — 프로필에서 안내 메일 수신을 바꿀 때", () => {
  const now = new Date("2026-12-14T03:00:00Z");
  const earlier = new Date("2026-12-01T00:00:00Z");

  test("새로 켜면 지금 시각을 남긴다", () => {
    expect(
      nextEmailNoticeAgreedAt({
        current: null,
        agreed: true,
        canReceive: true,
        now,
      }),
    ).toEqual(now);
  });

  test("이미 켜 둔 채로 다시 저장하면 처음 동의한 시각을 그대로 둔다", () => {
    expect(
      nextEmailNoticeAgreedAt({
        current: earlier,
        agreed: true,
        canReceive: true,
        now,
      }),
    ).toEqual(earlier);
  });

  test("끄면 비운다", () => {
    expect(
      nextEmailNoticeAgreedAt({
        current: earlier,
        agreed: false,
        canReceive: true,
        now,
      }),
    ).toBeNull();
  });

  test("메일을 받을 수 없는 계정은 켜도 비운다", () => {
    expect(
      nextEmailNoticeAgreedAt({
        current: null,
        agreed: true,
        canReceive: false,
        now,
      }),
    ).toBeNull();
  });
});
