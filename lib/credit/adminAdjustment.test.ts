import { describe, expect, test } from "vitest";
import {
  ADMIN_CREDIT_MAX,
  ADMIN_CREDIT_MEMO_MAX,
  parseAdminCreditAdjustment,
} from "./adminAdjustment";

describe("parseAdminCreditAdjustment", () => {
  test("목표 잔액과 다듬은 메모를 돌려준다", () => {
    expect(
      parseAdminCreditAdjustment({ credits: 250, memo: "  이벤트 보상  " }),
    ).toEqual({
      targetCredits: 250,
      memo: "이벤트 보상",
      expectedCredits: null,
    });
  });

  test("화면이 본 잔액(expectedCredits)은 선택이고, 보내면 0 이상의 정수여야 한다", () => {
    expect(
      parseAdminCreditAdjustment({ credits: 1, expectedCredits: 0 })
        .expectedCredits,
    ).toBe(0);
    expect(
      parseAdminCreditAdjustment({ credits: 1, expectedCredits: 120 })
        .expectedCredits,
    ).toBe(120);
    expect(
      parseAdminCreditAdjustment({ credits: 1, expectedCredits: null })
        .expectedCredits,
    ).toBeNull();
    for (const expectedCredits of ["120", -1, 1.5, Number.NaN]) {
      expect(() =>
        parseAdminCreditAdjustment({ credits: 1, expectedCredits }),
      ).toThrow(
        expect.objectContaining({
          statusCode: 400,
          code: "INVALID_EXPECTED_CREDITS",
        }),
      );
    }
  });

  test("메모가 없거나 비었으면 null이다", () => {
    expect(parseAdminCreditAdjustment({ credits: 0 }).memo).toBeNull();
    expect(
      parseAdminCreditAdjustment({ credits: 0, memo: null }).memo,
    ).toBeNull();
    expect(
      parseAdminCreditAdjustment({ credits: 0, memo: "   " }).memo,
    ).toBeNull();
  });

  test.each([
    ["문자열", "100"],
    ["소수", 1.5],
    ["NaN", Number.NaN],
    ["없음", undefined],
  ])("크레딧이 %s이면 400이다", (_, credits) => {
    expect(() => parseAdminCreditAdjustment({ credits })).toThrow(
      expect.objectContaining({ statusCode: 400, code: "INVALID_CREDITS" }),
    );
  });

  test("0과 상한은 받고, 음수와 상한 초과는 거절한다", () => {
    expect(parseAdminCreditAdjustment({ credits: 0 }).targetCredits).toBe(0);
    expect(
      parseAdminCreditAdjustment({ credits: ADMIN_CREDIT_MAX }).targetCredits,
    ).toBe(ADMIN_CREDIT_MAX);
    for (const credits of [-1, ADMIN_CREDIT_MAX + 1]) {
      expect(() => parseAdminCreditAdjustment({ credits })).toThrow(
        expect.objectContaining({ code: "INVALID_CREDITS" }),
      );
    }
  });

  test("상한 문구의 숫자가 상수와 같다", () => {
    expect(() => parseAdminCreditAdjustment({ credits: -1 })).toThrow(
      ADMIN_CREDIT_MAX.toLocaleString("en-US"),
    );
  });

  test("메모가 문자열이 아니거나 너무 길면 400이다", () => {
    expect(() =>
      parseAdminCreditAdjustment({ credits: 1, memo: { text: "x" } }),
    ).toThrow(expect.objectContaining({ code: "INVALID_MEMO" }));
    expect(() =>
      parseAdminCreditAdjustment({
        credits: 1,
        memo: "가".repeat(ADMIN_CREDIT_MEMO_MAX + 1),
      }),
    ).toThrow(expect.objectContaining({ code: "INVALID_MEMO" }));
    // 상한 글자 수는 받는다. 이모지도 한 글자로 센다.
    expect(
      parseAdminCreditAdjustment({
        credits: 1,
        memo: "😀".repeat(ADMIN_CREDIT_MEMO_MAX),
      }).memo,
    ).toHaveLength(ADMIN_CREDIT_MEMO_MAX * 2);
  });

  test("본문이 객체가 아니면 400이다", () => {
    expect(() => parseAdminCreditAdjustment(null)).toThrow(
      expect.objectContaining({ code: "INVALID_CREDITS" }),
    );
  });
});
