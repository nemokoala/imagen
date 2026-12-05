import { describe, expect, test } from "vitest";
import {
  addDays,
  daysUntilNextWeek,
  formatMonthDay,
  getWeekDateKeys,
  kstDayStart,
  toKstDateKey,
  weekEndOf,
  weekStartOf,
} from "./kst";

// 2026-12-07은 월요일, 2026-12-13은 일요일이다.

describe("toKstDateKey", () => {
  test("UTC 15:00에 KST 날짜가 바뀐다", () => {
    expect(toKstDateKey(new Date("2026-12-06T14:59:59.999Z"))).toBe(
      "2026-12-06",
    );
    expect(toKstDateKey(new Date("2026-12-06T15:00:00.000Z"))).toBe(
      "2026-12-07",
    );
  });

  test("UTC로는 전날인 연말 밤이 KST로는 새해다", () => {
    expect(toKstDateKey(new Date("2026-12-31T15:00:00.000Z"))).toBe(
      "2027-01-01",
    );
  });
});

describe("addDays", () => {
  test("월과 해를 넘긴다", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  test("윤년 2월 29일을 지난다", () => {
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2028-02-29", 1)).toBe("2028-03-01");
  });
});

describe("weekStartOf / weekEndOf", () => {
  test("월요일은 그날이 주의 시작이다", () => {
    expect(weekStartOf("2026-12-07")).toBe("2026-12-07");
  });

  test("일요일은 앞선 월요일 주에 속한다", () => {
    expect(weekStartOf("2026-12-13")).toBe("2026-12-07");
    expect(weekEndOf("2026-12-13")).toBe("2026-12-13");
  });

  test("해를 걸친 주", () => {
    // 2027-01-01은 금요일이다.
    expect(weekStartOf("2027-01-01")).toBe("2026-12-28");
    expect(weekEndOf("2027-01-01")).toBe("2027-01-03");
  });
});

describe("getWeekDateKeys", () => {
  test("월요일부터 7일을 돌려준다", () => {
    expect(getWeekDateKeys("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
});

describe("daysUntilNextWeek", () => {
  test("일요일이면 내일 초기화된다", () => {
    expect(daysUntilNextWeek("2026-12-13")).toBe(1);
  });

  test("월요일이면 7일 남는다", () => {
    expect(daysUntilNextWeek("2026-12-07")).toBe(7);
  });
});

describe("kstDayStart", () => {
  test("KST 00:00은 전날 UTC 15:00이다", () => {
    expect(kstDayStart("2026-12-07").toISOString()).toBe(
      "2026-12-06T15:00:00.000Z",
    );
  });

  test("toKstDateKey와 서로 맞는다", () => {
    const start = kstDayStart("2027-01-01");
    expect(toKstDateKey(start)).toBe("2027-01-01");
    expect(toKstDateKey(new Date(start.getTime() - 1))).toBe("2026-12-31");
  });
});

describe("formatMonthDay", () => {
  test("앞자리 0을 뺀다", () => {
    expect(formatMonthDay("2026-01-05")).toBe("1/5");
  });
});
