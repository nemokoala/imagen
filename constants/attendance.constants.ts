import type { AttendanceSettingsData } from "@/types/attendance.interfaces";

/** 배포 직후 출석 설정 행이 없을 때 사용하는 기본값(관리자가 켜기 전까지 비활성화) */
export const DEFAULT_ATTENDANCE_SETTINGS: AttendanceSettingsData = {
  enabled: false,
  rewardPerDay: 50,
  weeklyBonus: 0,
};

/** 관리자 설정 검증용 보상 상한(오타로 과도한 크레딧이 풀리는 사고를 막는다) */
export const ATTENDANCE_REWARD_MIN = 0;
export const ATTENDANCE_REWARD_PER_DAY_MAX = 10000;
export const ATTENDANCE_WEEKLY_BONUS_MAX = 50000;

/** 주간 출석 주기 일수(월~일) */
export const ATTENDANCE_DAYS_PER_WEEK = 7;

/** 월요일부터 일요일까지 요일 라벨 */
export const ATTENDANCE_WEEKDAY_LABELS = [
  "월",
  "화",
  "수",
  "목",
  "금",
  "토",
  "일",
] as const;

/** 관리자 통계에서 조회하는 최근 주 수(이번 주 포함) */
export const ATTENDANCE_STATS_WEEKS = 8;
