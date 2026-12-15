"use client";

import { PlainButton } from "@/components/ui/plain-button";
import { useSyncExternalStore } from "react";
import { CalendarCheck2 } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { useAttendanceStatusQuery } from "@/queries/attendance/queries";
import { useOpenAttendanceModal } from "@/components/attendance/AttendanceModal";
import { ATTENDANCE_DAYS_PER_WEEK } from "@/constants/attendance.constants";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface AttendanceChipProps {
  className?: string;
}

/**
 * 이번 주 출석 현황을 보여주는 칩.
 * 출석 기능이 꺼져 있으면(enabled=false) 화면에서 숨기고,
 * 클릭하면 도장판 모달을 보기 모드(애니메이션 없음)로 연다.
 */
export function AttendanceChip({ className }: AttendanceChipProps) {
  const t = useTranslations("attendance");
  // Suspense 바깥에 마운트된 AttendanceChecker가 먼저 POST 응답으로 ["attendance"] 캐시를 채울 수 있어,
  // 페이지 본문이 하이드레이션될 때 서버(null)와 클라이언트(button) 마크업이 어긋날 수 있다.
  // useSyncExternalStore로 하이드레이션 중에는 서버와 동일하게 null을 그리고, 완료 후에만 칩을 표시한다.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const { data } = useAttendanceStatusQuery({
    enabled: isHydrated && isAuthenticated && !isLoading,
  });
  const openAttendanceModal = useOpenAttendanceModal();

  if (!isHydrated || !data || !data.enabled) {
    return null;
  }

  return (
    <PlainButton
      onClick={() => openAttendanceModal(data, { animateToday: false })}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-accent",
        className,
      )}
    >
      <CalendarCheck2 className="size-3.5 text-primary" />
      <span className="tabular-nums">
        {t("chip", {
          claimed: data.claimedDates.length,
          total: ATTENDANCE_DAYS_PER_WEEK,
        })}
      </span>
    </PlainButton>
  );
}
