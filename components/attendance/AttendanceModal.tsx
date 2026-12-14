"use client";

import { useCallback } from "react";
import { useRouter } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { Check, Coins, Gift, Lock } from "lucide-react";
import { useModal } from "@/providers/ModalProvider";
import { cn } from "@/lib/utils";
import { formatMonthDay, getWeekDateKeys } from "@/lib/date/kst";
import { ATTENDANCE_DAYS_PER_WEEK } from "@/constants/attendance.constants";
import type { AttendanceStatus } from "@/types/attendance.interfaces";

interface AttendanceModalProps {
  status: AttendanceStatus;
  /** 오늘 방금 출석해 지급받은 경우 도장 찍히는 애니메이션을 보여준다. */
  animateToday?: boolean;
}

/**
 * 주간 출석 도장판 모달 본문.
 * 기존 CommonModal(ModalProvider)의 content 슬롯 안에 렌더링된다.
 */
export function AttendanceModal({
  status,
  animateToday = false,
}: AttendanceModalProps) {
  const t = useTranslations("attendance.modal");
  const format = useFormatter();
  const claimedSet = new Set(status.claimedDates);
  const weekDates = getWeekDateKeys(status.weekStart);
  const maxWeekTotal =
    status.rewardPerDay * ATTENDANCE_DAYS_PER_WEEK + status.weeklyBonus;
  const progressPercent =
    maxWeekTotal > 0
      ? Math.min(100, Math.round((status.weekTotal / maxWeekTotal) * 100))
      : Math.round(
          (status.claimedDates.length / ATTENDANCE_DAYS_PER_WEEK) * 100,
        );
  const showRewardBanner = animateToday && status.claimedNow;
  const isWeeklyBonusGranted =
    showRewardBanner &&
    status.weeklyBonus > 0 &&
    status.claimedDates.length >= ATTENDANCE_DAYS_PER_WEEK;
  const resetText =
    status.resetInDays <= 1
      ? t("resetTomorrow")
      : t("resetIn", { days: status.resetInDays });
  const emphasize = (chunks: React.ReactNode) => (
    <strong className="font-semibold text-foreground tabular-nums">
      {chunks}
    </strong>
  );

  return (
    // 한국어 안내 문구가 글자 단위로 끊기지 않고 어절 단위로 줄바꿈되도록 break-keep을 둔다.
    <div className="w-full space-y-4 pt-2 text-left whitespace-normal break-keep">
      {/* 상단 보상 배너 */}
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-4 py-3 text-center">
        {showRewardBanner ? (
          <>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-base font-bold text-primary-soft-foreground tabular-nums">
              <Coins className="size-4 text-primary" />
              {t("rewardNow", { amount: format.number(status.rewardNow) })}
            </div>
            <p className="text-xs text-muted-foreground">
              {isWeeklyBonusGranted
                ? t("weeklyBonusGranted", {
                    amount: format.number(status.weeklyBonus),
                  })
                : t("rewardGranted")}
            </p>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Coins className="size-4 text-primary" />
              <span>
                {t("dailyReward", {
                  amount: format.number(status.rewardPerDay),
                })}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {claimedSet.has(status.today)
                ? t("claimedToday")
                : t("autoClaim")}
            </p>
          </>
        )}
      </div>

      {/* 월~일 7칸 도장판 */}
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7 sm:gap-2">
        {weekDates.map((dateKey, index) => {
          const isClaimed = claimedSet.has(dateKey);
          const isToday = dateKey === status.today;
          const isMissed = !isClaimed && dateKey < status.today;
          const isTodayJustClaimed = isClaimed && isToday && animateToday;
          const isSundayWithBonus =
            index === ATTENDANCE_DAYS_PER_WEEK - 1 && status.weeklyBonus > 0;

          return (
            <div
              key={dateKey}
              className={cn(
                "relative flex min-h-[88px] min-w-0 flex-col items-center justify-between rounded-xl border px-1 py-2 text-center transition-colors",
                // 모바일(4열)에서는 마지막 일요일 칸을 2칸 폭으로 배치해 2번째 줄을 깔끔하게 채운다.
                index === ATTENDANCE_DAYS_PER_WEEK - 1 &&
                  "col-span-2 sm:col-span-1",
                // 모달 본문이 overflow-x-hidden이라 바깥 링은 가장자리 칸에서 잘린다. 링을 안쪽에 그린다.
                isTodayJustClaimed &&
                  "border-primary bg-primary-soft/70 ring-1 ring-primary/40 ring-inset",
                isClaimed &&
                  !isTodayJustClaimed &&
                  "border-primary/35 bg-primary-soft/40",
                isMissed && "border-border/60 bg-muted/40 opacity-55",
                !isClaimed && !isMissed && "border-border bg-card",
              )}
            >
              {/* 요일 + 날짜 */}
              <div className="flex flex-col items-center leading-tight">
                <span
                  className={cn(
                    "text-xs font-semibold",
                    isToday ? "text-primary" : "text-foreground",
                  )}
                >
                  {/* 요일 이름은 화면 언어로 포맷한다. 날짜 키는 KST 날짜라 UTC 자정으로 읽어 요일이 밀리지 않게 한다. */}
                  {format.dateTime(new Date(`${dateKey}T00:00:00Z`), {
                    weekday: "short",
                    timeZone: "UTC",
                  })}
                </span>
                <span className="text-micro text-muted-foreground tabular-nums">
                  {formatMonthDay(dateKey)}
                </span>
              </div>

              {/* 중앙 상태 표시 */}
              <div className="my-1 flex h-8 items-center justify-center">
                {isTodayJustClaimed ? (
                  <motion.div
                    initial={{ scale: 2.2, opacity: 0, rotate: -24 }}
                    animate={{ scale: 1, opacity: 1, rotate: -6 }}
                    transition={{
                      type: "spring",
                      stiffness: 320,
                      damping: 18,
                      delay: 0.12,
                    }}
                    className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm"
                  >
                    <Check className="size-4 stroke-[2.75]" />
                  </motion.div>
                ) : isClaimed ? (
                  <div className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3.5 stroke-[2.5]" />
                  </div>
                ) : isMissed ? (
                  <span className="text-caption font-medium whitespace-nowrap text-muted-foreground">
                    {t("missed")}
                  </span>
                ) : (
                  <Lock className="size-4 text-muted-foreground/70" />
                )}
              </div>

              {/* 하단 라벨 (개근 보너스가 있으면 일요일 칸에 표시) */}
              <div className="flex min-h-[16px] max-w-full items-center justify-center">
                {isSundayWithBonus ? (
                  <span className="inline-flex max-w-full items-center gap-0.5 overflow-hidden rounded-full bg-warning/15 px-1 py-0.5 text-micro font-semibold text-warning tabular-nums">
                    <Gift className="size-2.5 shrink-0" />
                    <span className="truncate">
                      +{format.number(status.weeklyBonus)}
                    </span>
                  </span>
                ) : isClaimed ? (
                  <span className="text-micro font-medium whitespace-nowrap text-primary">
                    {t("done")}
                  </span>
                ) : isMissed ? (
                  <span className="text-micro text-muted-foreground">-</span>
                ) : (
                  <span className="max-w-full truncate text-micro text-muted-foreground tabular-nums">
                    +{format.number(status.rewardPerDay)}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {status.weeklyBonus > 0 && (
        <p className="flex items-center justify-center gap-1 text-center text-xs text-muted-foreground">
          <Gift className="size-3.5 shrink-0 text-warning" />
          <span>
            {t.rich("weeklyBonusInfo", {
              amount: format.number(status.weeklyBonus),
              strong: (chunks) => (
                <strong className="font-semibold text-foreground">
                  {chunks}
                </strong>
              ),
            })}
          </span>
        </p>
      )}

      {/* 주간 누적 및 초기화 안내 */}
      <div className="space-y-2 rounded-xl border border-border bg-card px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
          <span className="text-muted-foreground">
            {t.rich("weekTotal", {
              total: format.number(status.weekTotal),
              max: format.number(maxWeekTotal),
              strong: emphasize,
            })}
          </span>
          <span className="shrink-0 font-medium text-primary">{resetText}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

/** CommonModal을 통해 주간 출석 도장판 모달을 여는 훅 */
export function useOpenAttendanceModal() {
  const t = useTranslations("attendance.modal");
  const { changeModalContent } = useModal();
  const router = useRouter();

  return useCallback(
    (status: AttendanceStatus, options: { animateToday?: boolean } = {}) => {
      const animateToday = options.animateToday ?? false;
      changeModalContent(
        {
          title:
            animateToday && status.claimedNow ? t("titleClaimed") : t("title"),
          content: (
            <AttendanceModal status={status} animateToday={animateToday} />
          ),
          cancelable: true,
          cancelText: t("close"),
          confirmText: t("goGenerate"),
          // CommonModal 기본값인 w-fit은 fixed + left-1/2 배치에서 shrink-to-fit 폭이
          // 화면 절반으로 제한되므로, 도장판 7열과 안내 문구가 잘리지 않게 정해진 폭을 넘긴다.
          className: "w-[calc(100%-2rem)] max-w-lg px-5 sm:px-8",
        },
        () => {
          router.push("/generate");
        },
      );
    },
    [changeModalContent, router, t],
  );
}
