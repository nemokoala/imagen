// KST(Asia/Seoul) 날짜 키 계산 순수 함수 모음.
// 서버·MySQL 시간대 설정에 기대지 않고, 클라이언트에서도 그대로 import해 쓸 수 있도록
// 서버 전용 모듈(Prisma 등)을 가져오지 않는다.

const kstDateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** "YYYY-MM-DD" 날짜 키를 UTC 자정 Date로 바꾼다. 모든 날짜 산술은 UTC 메서드로만 수행한다. */
function parseDateKeyUtc(dateKey: string): Date {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatUtcDateKey(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** 주어진 시각을 한국 표준시(Asia/Seoul) 기준 "YYYY-MM-DD" 문자열로 변환한다. */
export function toKstDateKey(date: Date = new Date()): string {
  return kstDateFormatter.format(date);
}

/** 날짜 키에 일수(음수 가능)를 더한 새 날짜 키를 돌려준다. */
export function addDays(dateKey: string, days: number): string {
  const utcDate = parseDateKeyUtc(dateKey);
  utcDate.setUTCDate(utcDate.getUTCDate() + days);
  return formatUtcDateKey(utcDate);
}

/** 날짜 키가 속한 주의 월요일 날짜 키를 돌려준다(주간 출석 주기: 월 00:00 ~ 일 23:59 KST). */
export function weekStartOf(dateKey: string): string {
  const utcDate = parseDateKeyUtc(dateKey);
  const dayOfWeek = utcDate.getUTCDay(); // 일=0, 월=1, ..., 토=6
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  return addDays(dateKey, diffToMonday);
}

/** 날짜 키가 속한 주의 일요일 날짜 키를 돌려준다. */
export function weekEndOf(dateKey: string): string {
  return addDays(weekStartOf(dateKey), 6);
}

/** 월요일 날짜 키로부터 월~일 7일치 날짜 키 배열을 만든다. */
export function getWeekDateKeys(weekStartKey: string): string[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStartKey, index));
}

/** 다음 월요일(도장판 초기화)까지 남은 일수를 돌려준다. 일요일이면 1(내일 초기화)이다. */
export function daysUntilNextWeek(dateKey: string): number {
  const dayOfWeek = parseDateKeyUtc(dateKey).getUTCDay();
  return dayOfWeek === 0 ? 1 : 8 - dayOfWeek;
}

/** 날짜 키를 "M/D" 형식으로 바꾼다(도장판 칸 날짜 표기용). */
export function formatMonthDay(dateKey: string): string {
  const [, month, day] = dateKey.split("-").map(Number);
  return `${month}/${day}`;
}

/** 날짜 키의 KST 00:00을 실제 시각(Date)으로 돌려준다. KST는 서머타임이 없어 늘 UTC+9다. */
export function kstDayStart(dateKey: string): Date {
  return new Date(parseDateKeyUtc(dateKey).getTime() - 9 * 60 * 60_000);
}
