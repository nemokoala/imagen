import { describe, expect, test } from "vitest";
import { parseIdParam } from "./idParam";

describe("parseIdParam", () => {
  test.each(["1", "12", "9007199254740991"])("%s는 그 번호다", (value) => {
    expect(parseIdParam(value)).toBe(Number(value));
  });

  test.each([
    ["숫자 뒤 글자", "12abc"],
    ["앞자리 0", "012"],
    ["0", "0"],
    ["음수", "-1"],
    ["소수", "1.5"],
    ["지수 표기", "1e3"],
    ["공백", " 12"],
    ["빈 값", ""],
    ["안전한 정수 초과", "9007199254740992"],
  ])("%s(%s)는 null이다", (_, value) => {
    expect(parseIdParam(value)).toBeNull();
  });

  test("없으면 null이다", () => {
    expect(parseIdParam(null)).toBeNull();
    expect(parseIdParam(undefined)).toBeNull();
  });
});
