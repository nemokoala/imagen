export interface AttendanceSettingsData {
  enabled: boolean;
  rewardPerDay: number;
  weeklyBonus: number;
}

export interface AttendanceStatus {
  enabled: boolean;
  today: string; // KST 날짜 키 (YYYY-MM-DD)
  weekStart: string; // 이번 주 월요일 (YYYY-MM-DD)
  weekEnd: string; // 이번 주 일요일 (YYYY-MM-DD)
  claimedDates: string[]; // 이번 주 출석한 날짜 키 목록
  claimedNow: boolean; // 이번 호출로 지급됐는지 (GET은 항상 false)
  rewardNow: number; // 이번 호출로 지급한 금액(보너스 포함), 없으면 0
  weekTotal: number; // 이번 주 출석으로 받은 크레딧 합
  rewardPerDay: number;
  weeklyBonus: number;
  resetInDays: number; // 다음 월요일까지 남은 일수 (일요일이면 1)
}

export interface AttendanceDailyStat {
  dateKey: string;
  label: string;
  count: number;
}

export interface AttendanceWeeklyStat {
  weekStart: string;
  weekEnd: string;
  participants: number; // 해당 주 1회 이상 출석한 고유 사용자 수
  checkInCount: number; // 해당 주 총 출석 건수
  totalReward: number; // 해당 주 지급한 크레딧 총합
}

export interface AttendanceAdminStats {
  thisWeekStart: string;
  thisWeekEnd: string;
  thisWeekDaily: AttendanceDailyStat[];
  thisWeekPerfectCount: number; // 이번 주 7일 개근자 수
  recentWeeks: AttendanceWeeklyStat[]; // 최근 8주 (이번 주가 0번, 최신순)
}

export interface AttendanceAdminResponse {
  settings: AttendanceSettingsData;
  stats: AttendanceAdminStats;
}
