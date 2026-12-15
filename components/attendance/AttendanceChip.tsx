"use client";

import { PlainButton } from "@/components/ui/plain-button";
import { useEffect, useSyncExternalStore } from "react";
import { CalendarCheck2 } from "lucide-react";
import { useUserStore } from "@/stores/userStore";
import { useAttendanceStatusQuery } from "@/queries/attendance/queries";
import { useOpenAttendanceModal } from "@/components/attendance/AttendanceModal";
import { ATTENDANCE_DAYS_PER_WEEK } from "@/constants/attendance.constants";
import { Skeleton } from "@/components/ui/skeleton";
import { saveLayoutHint } from "@/lib/layoutHints";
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
 * 현황을 받기 전에는 지난번에 칩이 보였을 때만 같은 크기의 자리를 비워 둔다(lib/layoutHints.ts).
 */
export function AttendanceChip({ className }: AttendanceChipProps) {
  const t = useTranslations("attendance");
  // Suspense 바깥에 마운트된 AttendanceChecker가 먼저 POST 응답으로 ["attendance"] 캐시를 채울 수 있어,
  // 페이지 본문이 하이드레이션될 때 서버(자리 표시)와 클라이언트(button) 마크업이 어긋날 수 있다.
  // useSyncExternalStore로 하이드레이션 중에는 서버와 동일하게 자리 표시를 그리고, 완료 후에만 칩을 표시한다.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    getClientSnapshot,
    getServerSnapshot,
  );
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const { data, isPending } = useAttendanceStatusQuery({
    enabled: isHydrated && isAuthenticated && !isLoading,
  });
  const openAttendanceModal = useOpenAttendanceModal();

  const isEnabled = data?.enabled;
  useEffect(() => {
    if (isEnabled === undefined) return;
    saveLayoutHint("attendanceChip", isEnabled ? "shown" : null);
  }, [isEnabled]);

  // 로그인이 확인되지 않으면 조회가 시작되지 않아 isPending이 계속 true다. 그때는 자리를 비워 두지 않는다.
  const isWaiting = !isHydrated || isLoading || (isAuthenticated && isPending);
  if (isWaiting) {
    // 실제 칩과 같은 문구를 안 보이게 넣어 언어마다 다른 너비까지 맞춘다.
    return (
      <Skeleton
        aria-hidden
        className={cn(
          "hidden shrink-0 items-center rounded-full in-data-[attendance-chip=shown]:inline-flex",
          className,
        )}
      >
        <span className="invisible inline-flex items-center gap-1.5 border px-3 py-1 text-xs font-medium">
          <CalendarCheck2 className="size-3.5" />
          <span className="tabular-nums">
            {t("chip", { claimed: 0, total: ATTENDANCE_DAYS_PER_WEEK })}
          </span>
        </span>
      </Skeleton>
    );
  }

  if (!data?.enabled) {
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
