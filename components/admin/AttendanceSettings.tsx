"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useAdminAttendanceQuery } from "@/queries/attendance/queries";
import { useUpdateAttendanceSettingsMutation } from "@/queries/attendance/mutations";
import { AdminSectionHeader } from "@/components/admin/AdminSection";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import {
  ATTENDANCE_REWARD_MIN,
  ATTENDANCE_REWARD_PER_DAY_MAX,
  ATTENDANCE_WEEKLY_BONUS_MAX,
  DEFAULT_ATTENDANCE_SETTINGS,
} from "@/constants/attendance.constants";

const LOCKED_FIELD_CLASS = "disabled:opacity-100";
const GROUP_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

interface EditingFormState {
  enabled: boolean;
  rewardPerDay: string;
  weeklyBonus: string;
}

function StatCard({
  label,
  value,
  unit,
}: {
  label: string;
  value: string;
  unit?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1.5 text-2xl font-bold text-foreground tabular-nums">
        {value}
        {unit && (
          <span className="ml-1 text-sm font-normal text-muted-foreground">
            {unit}
          </span>
        )}
      </p>
    </div>
  );
}

export function AttendanceSettingsComponent() {
  const { data, isLoading, error } = useAdminAttendanceQuery();
  const updateMutation = useUpdateAttendanceSettingsMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<EditingFormState>({
    enabled: DEFAULT_ATTENDANCE_SETTINGS.enabled,
    rewardPerDay: String(DEFAULT_ATTENDANCE_SETTINGS.rewardPerDay),
    weeklyBonus: String(DEFAULT_ATTENDANCE_SETTINGS.weeklyBonus),
  });

  const currentSettings = data?.settings ?? DEFAULT_ATTENDANCE_SETTINGS;
  const displayedEnabled = isEditing
    ? formState.enabled
    : currentSettings.enabled;
  const displayedRewardPerDay = isEditing
    ? formState.rewardPerDay
    : String(currentSettings.rewardPerDay);
  const displayedWeeklyBonus = isEditing
    ? formState.weeklyBonus
    : String(currentSettings.weeklyBonus);

  const handleEdit = () => {
    if (!data) return;
    setFormState({
      enabled: data.settings.enabled,
      rewardPerDay: String(data.settings.rewardPerDay),
      weeklyBonus: String(data.settings.weeklyBonus),
    });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  const handleSave = async () => {
    const rewardPerDay = Number(formState.rewardPerDay);
    const weeklyBonus = Number(formState.weeklyBonus);

    if (
      formState.rewardPerDay.trim() === "" ||
      !Number.isInteger(rewardPerDay) ||
      rewardPerDay < ATTENDANCE_REWARD_MIN ||
      rewardPerDay > ATTENDANCE_REWARD_PER_DAY_MAX
    ) {
      toast.error(
        `일일 보상은 ${ATTENDANCE_REWARD_MIN}~${ATTENDANCE_REWARD_PER_DAY_MAX.toLocaleString()} 사이의 정수로 입력해주세요.`,
      );
      return;
    }

    if (
      formState.weeklyBonus.trim() === "" ||
      !Number.isInteger(weeklyBonus) ||
      weeklyBonus < ATTENDANCE_REWARD_MIN ||
      weeklyBonus > ATTENDANCE_WEEKLY_BONUS_MAX
    ) {
      toast.error(
        `개근 보너스는 ${ATTENDANCE_REWARD_MIN}~${ATTENDANCE_WEEKLY_BONUS_MAX.toLocaleString()} 사이의 정수로 입력해주세요.`,
      );
      return;
    }

    try {
      await updateMutation.mutateAsync({
        enabled: formState.enabled,
        rewardPerDay,
        weeklyBonus,
      });
      toast.success("출석 설정이 저장되었습니다.");
      setIsEditing(false);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "출석 설정 저장에 실패했습니다.";
      toast.error(message);
    }
  };

  if (error) {
    return <div className="p-4 text-destructive">에러가 발생했습니다.</div>;
  }

  const locked = !isEditing;
  const stats = data?.stats;
  const thisWeekSummary = stats?.recentWeeks[0];
  const maxDailyCount = Math.max(
    1,
    ...(stats?.thisWeekDaily.map((item) => item.count) ?? [0]),
  );

  return (
    <div className="space-y-6">
      <AdminSectionHeader
        title="주간 출석 설정"
        description="금액을 바꾸면 이후 지급부터 적용되고, 끄면 즉시 중단됩니다(이미 준 크레딧은 회수하지 않습니다)."
        actions={
          !isEditing ? (
            <Button onClick={handleEdit} disabled={!data}>
              수정
            </Button>
          ) : (
            <>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                저장
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                취소
              </Button>
            </>
          )
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : (
        <>
          {/* 설정 영역 */}
          <section className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">
              보상 및 동작
            </h3>
            <div className={GROUP_CLASS}>
              <div className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    주간 출석 사용
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    매주 월요일 00:00 ~ 일요일 23:59(KST) 동안 첫 접속 시 하루
                    1회 크레딧을 지급합니다. 끄면 즉시 중단되며 이미 준 크레딧은
                    회수하지 않습니다.
                  </p>
                </div>
                <Switch
                  checked={displayedEnabled}
                  disabled={locked}
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, enabled: checked }))
                  }
                  aria-label="주간 출석 사용"
                />
              </div>

              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    일일 출석 보상 (크레딧)
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    KST 날짜마다 1회 지급할 크레딧입니다(
                    {ATTENDANCE_REWARD_MIN}~
                    {ATTENDANCE_REWARD_PER_DAY_MAX.toLocaleString()}). 금액을
                    바꾸면 이후 지급부터 적용됩니다.
                  </p>
                </div>
                <div className="w-full shrink-0 sm:w-40">
                  <Input
                    type="number"
                    min={ATTENDANCE_REWARD_MIN}
                    max={ATTENDANCE_REWARD_PER_DAY_MAX}
                    step={1}
                    value={displayedRewardPerDay}
                    disabled={locked}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        rewardPerDay: event.target.value,
                      }))
                    }
                    className={cn("tabular-nums", locked && LOCKED_FIELD_CLASS)}
                    aria-label="일일 출석 보상"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    7일 개근 보너스 (크레딧)
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    한 주에 7회 모두 출석하면 7번째 출석에 추가로 지급할
                    크레딧입니다(0이면 없음, 최대{" "}
                    {ATTENDANCE_WEEKLY_BONUS_MAX.toLocaleString()}).
                  </p>
                </div>
                <div className="w-full shrink-0 sm:w-40">
                  <Input
                    type="number"
                    min={ATTENDANCE_REWARD_MIN}
                    max={ATTENDANCE_WEEKLY_BONUS_MAX}
                    step={1}
                    value={displayedWeeklyBonus}
                    disabled={locked}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        weeklyBonus: event.target.value,
                      }))
                    }
                    className={cn("tabular-nums", locked && LOCKED_FIELD_CLASS)}
                    aria-label="7일 개근 보너스"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 통계 영역 */}
          {stats && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-sm font-medium text-muted-foreground">
                  출석 통계
                </h3>
                <span className="text-xs text-muted-foreground tabular-nums">
                  이번 주 기준: {stats.thisWeekStart} ~ {stats.thisWeekEnd}{" "}
                  (KST)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <StatCard
                  label="이번 주 참여자"
                  value={(thisWeekSummary?.participants ?? 0).toLocaleString()}
                  unit="명"
                />
                <StatCard
                  label="이번 주 총 출석"
                  value={(thisWeekSummary?.checkInCount ?? 0).toLocaleString()}
                  unit="회"
                />
                <StatCard
                  label="이번 주 지급 크레딧"
                  value={(thisWeekSummary?.totalReward ?? 0).toLocaleString()}
                  unit="크레딧"
                />
                <StatCard
                  label="이번 주 개근자"
                  value={stats.thisWeekPerfectCount.toLocaleString()}
                  unit="명"
                />
              </div>

              {/* 이번 주 요일별 출석자 수 */}
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="mb-4 text-sm font-medium text-foreground">
                  이번 주 요일별 출석자 수
                </p>
                <div className="grid grid-cols-7 gap-2">
                  {stats.thisWeekDaily.map((day) => {
                    const heightPercent =
                      day.count > 0
                        ? Math.max(
                            12,
                            Math.round((day.count / maxDailyCount) * 100),
                          )
                        : 0;
                    return (
                      <div
                        key={day.dateKey}
                        className="flex flex-col items-center gap-2"
                      >
                        <span className="text-xs font-semibold text-foreground tabular-nums">
                          {day.count.toLocaleString()}
                        </span>
                        <div className="flex h-24 w-full max-w-10 items-end justify-center rounded-md bg-muted/60 p-1">
                          {heightPercent > 0 && (
                            <div
                              className="w-full rounded-sm bg-primary transition-all duration-300"
                              style={{ height: `${heightPercent}%` }}
                            />
                          )}
                        </div>
                        <div className="text-center leading-tight">
                          <p className="text-xs font-medium text-foreground">
                            {day.label}
                          </p>
                          <p className="text-[10px] text-muted-foreground tabular-nums">
                            {day.dateKey.slice(5)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 최근 8주 주별 집계 */}
              <div className="overflow-hidden rounded-xl border border-border bg-card">
                <div className="border-b border-border px-4 py-3">
                  <p className="text-sm font-medium text-foreground">
                    최근 8주 주별 집계
                  </p>
                </div>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="px-4">주차 (KST)</TableHead>
                      <TableHead className="px-4 text-right">참여자</TableHead>
                      <TableHead className="px-4 text-right">총 출석</TableHead>
                      <TableHead className="px-4 text-right">
                        지급 크레딧
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {stats.recentWeeks.map((week, index) => (
                      <TableRow key={week.weekStart}>
                        <TableCell className="px-4 tabular-nums">
                          <div className="flex items-center gap-2">
                            <span>
                              {week.weekStart} ~ {week.weekEnd}
                            </span>
                            {index === 0 && (
                              <span className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-semibold text-primary-soft-foreground">
                                이번 주
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="px-4 text-right tabular-nums">
                          {week.participants.toLocaleString()}명
                        </TableCell>
                        <TableCell className="px-4 text-right tabular-nums">
                          {week.checkInCount.toLocaleString()}회
                        </TableCell>
                        <TableCell className="px-4 text-right font-medium tabular-nums">
                          {week.totalReward.toLocaleString()} 크레딧
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
