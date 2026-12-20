import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { creditService } from "@/lib/services/credit/creditService";
import { NotificationType } from "@/lib/generated/prisma";
import { notificationService } from "@/lib/services/notification/notificationService";
import {
  addDays,
  daysUntilNextWeek,
  getWeekDateKeys,
  toKstDateKey,
  weekStartOf,
} from "@/lib/date/kst";
import {
  ATTENDANCE_DAYS_PER_WEEK,
  ATTENDANCE_REWARD_MIN,
  ATTENDANCE_REWARD_PER_DAY_MAX,
  ATTENDANCE_STATS_WEEKS,
  ATTENDANCE_WEEKDAY_LABELS,
  ATTENDANCE_WEEKLY_BONUS_MAX,
  DEFAULT_ATTENDANCE_SETTINGS,
} from "@/constants/attendance.constants";
import type {
  AttendanceAdminStats,
  AttendanceSettingsData,
  AttendanceStatus,
} from "@/types/attendance.interfaces";

const toSettingsData = (
  settings: AttendanceSettingsData,
): AttendanceSettingsData => ({
  enabled: settings.enabled,
  rewardPerDay: settings.rewardPerDay,
  weeklyBonus: settings.weeklyBonus,
});

// Next 개발 서버에서는 라우트마다 @/lib/generated/prisma 모듈 인스턴스가 따로 생성될 수 있는 반면,
// lib/prisma.ts는 다른 라우트가 먼저 만든 globalThis.prisma를 재사용한다.
// 그래서 던져진 오류 클래스와 여기서 import한 Prisma 네임스페이스의 클래스가 달라
// `instanceof Prisma.PrismaClientKnownRequestError`가 false가 될 수 있으므로 코드 값으로 판별한다.
const isUniqueConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2002";

/**
 * 지급이 커밋된 뒤 알림 목록에 출석 기록을 남긴다.
 * 지급 근거는 AttendanceCheckIn이고 알림은 사용자가 다시 보는 편의 기록이라,
 * 알림 저장이 실패해도 지급을 되돌리거나 요청을 실패시키지 않고 로그만 남긴다.
 */
const recordAttendanceNotification = async (
  userId: number,
  reward: number,
  bonus: number,
  weekCount: number,
) => {
  const message =
    bonus > 0
      ? `7일 개근! 출석 보상 ${reward.toLocaleString("ko-KR")}크레딧을 받았어요(보너스 ${bonus.toLocaleString("ko-KR")} 포함)`
      : `출석 보상 ${reward.toLocaleString("ko-KR")}크레딧을 받았어요. 이번 주 ${weekCount}/${ATTENDANCE_DAYS_PER_WEEK}`;

  try {
    await notificationService.createSilentSystemNotification({
      userId,
      type: NotificationType.ATTENDANCE,
      message,
    });
  } catch (error) {
    console.error("출석 알림 저장 실패:", error);
  }
};

const findWeekCheckIns = (userId: number, weekStart: string, weekEnd: string) =>
  prisma.attendanceCheckIn.findMany({
    where: {
      userId,
      dateKey: { gte: weekStart, lte: weekEnd },
    },
    select: { dateKey: true, reward: true },
    orderBy: { dateKey: "asc" },
  });

const buildStatus = (
  settings: AttendanceSettingsData,
  today: string,
  weekStart: string,
  weekEnd: string,
  checkIns: { dateKey: string; reward: number }[],
  claimedNow: boolean,
  rewardNow: number,
): AttendanceStatus => {
  const claimedDates = checkIns.map((item) => item.dateKey).sort();
  const weekTotal = checkIns.reduce((sum, item) => sum + item.reward, 0);

  return {
    enabled: settings.enabled,
    today,
    weekStart,
    weekEnd,
    claimedDates,
    claimedNow,
    rewardNow,
    weekTotal,
    rewardPerDay: settings.rewardPerDay,
    weeklyBonus: settings.weeklyBonus,
    resetInDays: daysUntilNextWeek(today),
  };
};

export const attendanceService = {
  /** 출석 설정을 조회한다. 행이 없으면 기본값(enabled=false)으로 생성한다. */
  async getSettings(): Promise<AttendanceSettingsData> {
    let settings = await prisma.attendanceSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      try {
        settings = await prisma.attendanceSettings.create({
          data: {
            id: 1,
            ...DEFAULT_ATTENDANCE_SETTINGS,
          },
        });
      } catch (error) {
        // 최초 동시 요청이 겹쳐 생성 충돌이 나면 이미 만들어진 행을 다시 읽는다.
        if (isUniqueConstraintError(error)) {
          settings = await prisma.attendanceSettings.findUnique({
            where: { id: 1 },
          });
        } else {
          throw error;
        }
      }
    }

    return toSettingsData(settings ?? DEFAULT_ATTENDANCE_SETTINGS);
  },

  /** 관리자 출석 설정을 검증하고 저장한다. */
  async updateSettings(
    data: Partial<AttendanceSettingsData>,
  ): Promise<AttendanceSettingsData> {
    if (!data || typeof data !== "object") {
      throw new ApiError(
        "유효한 설정 값이 아닙니다.",
        400,
        "INVALID_ATTENDANCE_SETTINGS",
      );
    }

    const updateData: Partial<AttendanceSettingsData> = {};

    if (data.enabled !== undefined) {
      if (typeof data.enabled !== "boolean") {
        throw new ApiError(
          "출석 사용 여부는 boolean 값이어야 합니다.",
          400,
          "INVALID_ATTENDANCE_ENABLED",
        );
      }
      updateData.enabled = data.enabled;
    }

    if (data.rewardPerDay !== undefined) {
      if (
        typeof data.rewardPerDay !== "number" ||
        !Number.isInteger(data.rewardPerDay) ||
        data.rewardPerDay < ATTENDANCE_REWARD_MIN ||
        data.rewardPerDay > ATTENDANCE_REWARD_PER_DAY_MAX
      ) {
        throw new ApiError(
          `일일 보상은 ${ATTENDANCE_REWARD_MIN}~${ATTENDANCE_REWARD_PER_DAY_MAX.toLocaleString()} 사이의 정수여야 합니다.`,
          400,
          "INVALID_ATTENDANCE_REWARD",
        );
      }
      updateData.rewardPerDay = data.rewardPerDay;
    }

    if (data.weeklyBonus !== undefined) {
      if (
        typeof data.weeklyBonus !== "number" ||
        !Number.isInteger(data.weeklyBonus) ||
        data.weeklyBonus < ATTENDANCE_REWARD_MIN ||
        data.weeklyBonus > ATTENDANCE_WEEKLY_BONUS_MAX
      ) {
        throw new ApiError(
          `개근 보너스는 ${ATTENDANCE_REWARD_MIN}~${ATTENDANCE_WEEKLY_BONUS_MAX.toLocaleString()} 사이의 정수여야 합니다.`,
          400,
          "INVALID_ATTENDANCE_WEEKLY_BONUS",
        );
      }
      updateData.weeklyBonus = data.weeklyBonus;
    }

    const existing = await prisma.attendanceSettings.findUnique({
      where: { id: 1 },
    });

    if (!existing) {
      await prisma.attendanceSettings.create({
        data: {
          id: 1,
          ...DEFAULT_ATTENDANCE_SETTINGS,
          ...updateData,
        },
      });
    } else if (Object.keys(updateData).length > 0) {
      await prisma.attendanceSettings.update({
        where: { id: 1 },
        data: updateData,
      });
    }

    return this.getSettings();
  },

  /** 이번 주 출석 현황을 읽기 전용으로 조회한다(지급하지 않음). */
  async getStatus(
    userId: number,
    now: Date = new Date(),
  ): Promise<AttendanceStatus> {
    const settings = await this.getSettings();
    const today = toKstDateKey(now);
    const weekStart = weekStartOf(today);
    const weekEnd = addDays(weekStart, ATTENDANCE_DAYS_PER_WEEK - 1);

    const checkIns = await findWeekCheckIns(userId, weekStart, weekEnd);

    return buildStatus(settings, today, weekStart, weekEnd, checkIns, false, 0);
  },

  /**
   * 오늘(KST) 출석을 처리하고 크레딧을 지급한다.
   * 같은 날 중복·동시 호출이 들어와도 유니크 제약으로 하루 1회만 지급되며,
   * 이미 받은 경우에는 오류 대신 현재 상태를 돌려준다.
   */
  async checkIn(
    userId: number,
    now: Date = new Date(),
  ): Promise<AttendanceStatus> {
    const settings = await this.getSettings();
    const today = toKstDateKey(now);
    const weekStart = weekStartOf(today);
    const weekEnd = addDays(weekStart, ATTENDANCE_DAYS_PER_WEEK - 1);

    const existingCheckIns = await findWeekCheckIns(userId, weekStart, weekEnd);

    // 앞단 검사는 새로고침·새 탭처럼 이미 출석한 날의 흔한 요청에서 불필요한 트랜잭션과
    // User 행 잠금을 줄이는 지름길일 뿐이다. 동시에 들어온 첫 요청 두 건은 둘 다 여기를
    // 통과하므로, 실제 중복 방어는 아래 트랜잭션의 (userId, dateKey) 유니크 제약이 맡는다.
    if (
      !settings.enabled ||
      existingCheckIns.some((item) => item.dateKey === today)
    ) {
      return buildStatus(
        settings,
        today,
        weekStart,
        weekEnd,
        existingCheckIns,
        false,
        0,
      );
    }

    try {
      const grantedReward = await prisma.$transaction(async (tx) => {
        // InnoDB에서는 자식(AttendanceCheckIn)을 먼저 INSERT하면 FK 검사로 부모 User 행에 S 잠금이 걸려,
        // 동시 요청이 뒤이어 User 행 X 잠금을 시도할 때 상호 대기 데드락(1213)이 날 수 있다.
        // 따라서 User 행 X 잠금을 먼저 잡아 같은 사용자 요청을 직렬화한 뒤 출석 기록을 삽입한다.
        // deletedAt 확인: 탈퇴 직전에 인증을 통과한 요청이 탈퇴한 계정에 크레딧을 주지 않게 한다.
        const user = await creditService.lockUser(tx, userId);
        if (!user || user.deletedAt) {
          throw new ApiError(
            "탈퇴했거나 없는 계정입니다.",
            401,
            "ACCOUNT_NOT_FOUND",
          );
        }

        // 보너스 판단용: 이번 주 기존 출석 수가 6이면 오늘이 7번째(개근)다.
        const existingWeekCount = await tx.attendanceCheckIn.count({
          where: {
            userId,
            dateKey: { gte: weekStart, lte: weekEnd },
          },
        });

        const isWeeklyPerfect =
          existingWeekCount === ATTENDANCE_DAYS_PER_WEEK - 1;
        const reward = isWeeklyPerfect
          ? settings.rewardPerDay + settings.weeklyBonus
          : settings.rewardPerDay;

        // 이미 출석한 날이면 유니크 제약(P2002)으로 여기서 멈추고 트랜잭션째 되돌린다.
        const checkIn = await tx.attendanceCheckIn.create({
          data: {
            userId,
            dateKey: today,
            reward,
          },
        });
        // 원장의 출석 보상 행이 이 기록을 가리킨다(출석 기록 하나에 한 줄).
        await creditService.grantAttendanceReward(tx, checkIn);

        return reward;
      });

      await recordAttendanceNotification(
        userId,
        grantedReward,
        grantedReward - settings.rewardPerDay,
        existingCheckIns.length + 1,
      );

      return buildStatus(
        settings,
        today,
        weekStart,
        weekEnd,
        [...existingCheckIns, { dateKey: today, reward: grantedReward }],
        true,
        grantedReward,
      );
    } catch (error) {
      // 오늘 이미 출석한 경우(동시 요청 포함)는 정상 응답으로 상태만 내려준다.
      if (!isUniqueConstraintError(error)) {
        throw error;
      }
    }

    // 동시 요청으로 P2002가 발생한 드문 경로에서만 최신 이번 주 기록을 다시 조회한다.
    const latestCheckIns = await findWeekCheckIns(userId, weekStart, weekEnd);

    return buildStatus(
      settings,
      today,
      weekStart,
      weekEnd,
      latestCheckIns,
      false,
      0,
    );
  },

  /** 관리자용 주간 출석 통계를 집계한다(이번 주 요일별·개근자 수, 최근 8주 주별 집계). */
  async getAdminStats(now: Date = new Date()): Promise<AttendanceAdminStats> {
    const today = toKstDateKey(now);
    const thisWeekStart = weekStartOf(today);
    const thisWeekEnd = addDays(thisWeekStart, ATTENDANCE_DAYS_PER_WEEK - 1);
    const thisWeekDates = getWeekDateKeys(thisWeekStart);

    // 최신순 8주 범위(0번이 이번 주)
    const weekRanges = Array.from(
      { length: ATTENDANCE_STATS_WEEKS },
      (_, i) => {
        const weekStart = addDays(thisWeekStart, -i * ATTENDANCE_DAYS_PER_WEEK);
        const weekEnd = addDays(weekStart, ATTENDANCE_DAYS_PER_WEEK - 1);
        return { weekStart, weekEnd };
      },
    );

    const [dailyRows, weeklyUserGroups] = await Promise.all([
      prisma.attendanceCheckIn.groupBy({
        by: ["dateKey"],
        where: {
          dateKey: { gte: thisWeekStart, lte: thisWeekEnd },
        },
        _count: { _all: true },
      }),
      Promise.all(
        weekRanges.map(({ weekStart, weekEnd }) =>
          prisma.attendanceCheckIn.groupBy({
            by: ["userId"],
            where: {
              dateKey: { gte: weekStart, lte: weekEnd },
            },
            _count: { _all: true },
            _sum: { reward: true },
          }),
        ),
      ),
    ]);

    const dailyCountMap = new Map(
      dailyRows.map((row) => [row.dateKey, row._count._all]),
    );

    const thisWeekDaily = thisWeekDates.map((dateKey, index) => ({
      dateKey,
      label: ATTENDANCE_WEEKDAY_LABELS[index],
      count: dailyCountMap.get(dateKey) ?? 0,
    }));

    const thisWeekUserGroups = weeklyUserGroups[0] ?? [];
    const thisWeekPerfectCount = thisWeekUserGroups.filter(
      (row) => row._count._all >= ATTENDANCE_DAYS_PER_WEEK,
    ).length;

    const recentWeeks = weekRanges.map(({ weekStart, weekEnd }, index) => {
      const userGroups = weeklyUserGroups[index] ?? [];
      const participants = userGroups.length;
      const checkInCount = userGroups.reduce(
        (sum, row) => sum + row._count._all,
        0,
      );
      const totalReward = userGroups.reduce(
        (sum, row) => sum + (row._sum.reward ?? 0),
        0,
      );

      return {
        weekStart,
        weekEnd,
        participants,
        checkInCount,
        totalReward,
      };
    });

    return {
      thisWeekStart,
      thisWeekEnd,
      thisWeekDaily,
      thisWeekPerfectCount,
      recentWeeks,
    };
  },
};
