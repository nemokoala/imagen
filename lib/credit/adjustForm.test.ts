import { describe, expect, test } from "vitest";
import { ADMIN_CREDIT_MAX } from "./adminAdjustment";
import { adjustFormPreview, adjustTargetValue } from "./adjustForm";

describe("adjustTargetValue", () => {
  test("손대지 않은 목표 잔액은 최신 잔액을 따른다", () => {
    expect(adjustTargetValue(null, 111)).toBe("111");
    expect(adjustTargetValue(null, 300)).toBe("300");
  });

  test("손댄 값은 잔액이 바뀌어도 그대로 둔다(지운 빈 칸도)", () => {
    expect(adjustTargetValue("500", 777)).toBe("500");
    expect(adjustTargetValue("", 777)).toBe("");
  });
});

describe("adjustFormPreview", () => {
  test("차액은 최신 잔액으로 계산한다", () => {
    expect(adjustFormPreview("500", 777)).toEqual({
      target: 500,
      delta: -277,
    });
    expect(adjustFormPreview("250", 100)).toEqual({ target: 250, delta: 150 });
    expect(adjustFormPreview("100", 100)).toEqual({ target: 100, delta: 0 });
  });

  test.each([
    ["빈 칸", ""],
    ["공백", "  "],
    ["소수", "1.5"],
    ["음수", "-1"],
    ["상한 초과", String(ADMIN_CREDIT_MAX + 1)],
    ["숫자 아님", "abc"],
  ])("%s이면 목표와 차액이 없다", (_, value) => {
    expect(adjustFormPreview(value, 100)).toEqual({
      target: null,
      delta: null,
    });
  });

  test("0과 상한은 받는다", () => {
    expect(adjustFormPreview("0", 5).target).toBe(0);
    expect(adjustFormPreview(String(ADMIN_CREDIT_MAX), 0).target).toBe(
      ADMIN_CREDIT_MAX,
    );
  });
});
