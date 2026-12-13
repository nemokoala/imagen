"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Coins, Gift, Lock } from "lucide-react";
import { useModal } from "@/providers/ModalProvider";
import { cn } from "@/lib/utils";
import { formatMonthDay, getWeekDateKeys } from "@/lib/date/kst";
import {
  ATTENDANCE_DAYS_PER_WEEK,
  ATTENDANCE_WEEKDAY_LABELS,
} from "@/constants/attendance.constants";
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
      ? "내일 초기화"
      : `초기화까지 ${status.resetInDays}일`;

  return (
    // 한국어 안내 문구가 글자 단위로 끊기지 않고 어절 단위로 줄바꿈되도록 break-keep을 둔다.
    <div className="w-full space-y-4 pt-2 text-left whitespace-normal break-keep">
      {/* 상단 보상 배너 */}
      <div className="flex flex-col items-center gap-1.5 rounded-xl border border-border bg-muted/40 px-4 py-3 text-center">
        {showRewardBanner ? (
          <>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-3 py-1 text-base font-bold text-primary-soft-foreground tabular-nums">
              <Coins className="size-4 text-primary" />+
              {status.rewardNow.toLocaleString()} 크레딧
            </div>
            <p className="text-xs text-muted-foreground">
              {isWeeklyBonusGranted
                ? `7일 개근 보너스(+${status.weeklyBonus.toLocaleString()})가 함께 지급되었어요.`
                : "오늘 출석 보상이 크레딧에 바로 지급되었어요."}
            </p>
          </>
        ) : (
          <>
            <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
              <Coins className="size-4 text-primary" />
              <span>
                일일 출석 보상 +{status.rewardPerDay.toLocaleString()} 크레딧
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {claimedSet.has(status.today)
                ? "오늘 출석을 완료했어요. 내일 다시 방문해 도장을 모아보세요."
                : "매일 첫 접속 시 자동으로 출석 보상을 받을 수 있어요."}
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
                  {ATTENDANCE_WEEKDAY_LABELS[index]}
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
                    지남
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
                      +{status.weeklyBonus.toLocaleString()}
                    </span>
                  </span>
                ) : isClaimed ? (
                  <span className="text-micro font-medium whitespace-nowrap text-primary">
                    완료
                  </span>
                ) : isMissed ? (
                  <span className="text-micro text-muted-foreground">-</span>
                ) : (
                  <span className="max-w-full truncate text-micro text-muted-foreground tabular-nums">
                    +{status.rewardPerDay.toLocaleString()}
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
            한 주 7일 개근 시{" "}
            <strong className="font-semibold text-foreground">
              +{status.weeklyBonus.toLocaleString()} 크레딧
            </strong>{" "}
            보너스 추가 지급
          </span>
        </p>
      )}

      {/* 주간 누적 및 초기화 안내 */}
      <div className="space-y-2 rounded-xl border border-border bg-card px-3.5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs">
          <span className="text-muted-foreground">
            이번 주 누적{" "}
            <strong className="font-semibold text-foreground tabular-nums">
              {status.weekTotal.toLocaleString()} /{" "}
              {maxWeekTotal.toLocaleString()}
            </strong>{" "}
            크레딧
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
  const { changeModalContent } = useModal();
  const router = useRouter();

  return useCallback(
    (status: AttendanceStatus, options: { animateToday?: boolean } = {}) => {
      const animateToday = options.animateToday ?? false;
      changeModalContent(
        {
          title:
            animateToday && status.claimedNow
              ? "오늘의 출석 완료!"
              : "주간 출석 체크",
          content: (
            <AttendanceModal status={status} animateToday={animateToday} />
          ),
          cancelable: true,
          cancelText: "닫기",
          confirmText: "이미지 만들러 가기",
          // CommonModal 기본값인 w-fit은 fixed + left-1/2 배치에서 shrink-to-fit 폭이
          // 화면 절반으로 제한되므로, 도장판 7열과 안내 문구가 잘리지 않게 정해진 폭을 넘긴다.
          className: "w-[calc(100%-2rem)] max-w-lg px-5 sm:px-8",
        },
        () => {
          router.push("/generate");
        },
      );
    },
    [changeModalContent, router],
  );
}
