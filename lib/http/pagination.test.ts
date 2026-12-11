import { describe, expect, test } from "vitest";
import { readPagination } from "./pagination";

const OPTIONS = { defaultLimit: 20, maxLimit: 50 };
const read = (query: string) =>
  readPagination(new URLSearchParams(query), OPTIONS);

describe("readPagination", () => {
  test("값이 없으면 1쪽과 기본 개수다", () => {
    expect(read("")).toEqual({ page: 1, limit: 20 });
  });

  test("정상 값은 그대로 쓴다", () => {
    expect(read("page=3&limit=30")).toEqual({ page: 3, limit: 30 });
  });

  test("상한과 같은 개수는 그대로 쓴다", () => {
    expect(read("limit=50").limit).toBe(50);
  });

  test.each(["abc", "", "NaN", "-"])(
    "숫자가 아니면(%s) 기본값이다",
    (value) => {
      expect(read(`page=${value}&limit=${value}`)).toEqual({
        page: 1,
        limit: 20,
      });
    },
  );

  test.each(["0", "-1", "-100"])("1보다 작으면(%s) 기본값이다", (value) => {
    expect(read(`page=${value}&limit=${value}`)).toEqual({
      page: 1,
      limit: 20,
    });
  });

  test.each(["51", "1000000", "99999999999999999999999"])(
    "상한을 넘는 개수(%s)는 상한이다",
    (value) => {
      expect(read(`limit=${value}`).limit).toBe(50);
    },
  );

  // 쪽 번호가 정수로 정확히 나타나지 않을 만큼 크면 건너뛸 행 수가 정수가 아니게 되어 DB 조회가 500이 된다.
  test("안전한 정수 범위를 넘는 쪽 번호는 1쪽이다", () => {
    expect(read("page=99999999999999999999999").page).toBe(1);
  });

  test("소수는 정수 부분만 쓴다", () => {
    expect(read("page=2.7&limit=10.9")).toEqual({ page: 2, limit: 10 });
  });
});
