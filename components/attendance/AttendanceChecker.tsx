"use client";

import { useCallback, useEffect, useRef } from "react";
// 언어 접두사(/en)를 뗀 경로를 받아야 "/auth" 비교가 모든 언어에서 맞는다.
import { usePathname } from "@/i18n/navigation";
import { useUserStore } from "@/stores/userStore";
import { useCheckInAttendanceMutation } from "@/queries/attendance/mutations";
import { useOpenAttendanceModal } from "@/components/attendance/AttendanceModal";
import { toKstDateKey } from "@/lib/date/kst";

/**
 * 로그인 상태가 확인되면 하루 한 번 출석 체크(POST /api/attendance)를 호출하고,
 * 이번 호출로 보상을 받았을 때만 도장판 모달을 자동으로 띄운다.
 * 리프레시 토큰이 14일 유지되어 매일 로그인하지 않으므로 로그인 API가 아니라
 * 레이아웃 안에서 전역으로 동작한다.
 */
export function AttendanceChecker() {
  const pathname = usePathname();
  const userId = useUserStore((state) => state.user?.id ?? null);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const isLoading = useUserStore((state) => state.isLoading);
  const { mutateAsync: checkIn } = useCheckInAttendanceMutation();
  const openAttendanceModal = useOpenAttendanceModal();

  // "userId:YYYY-MM-DD" 형식으로 마지막 확인 날짜를 기억해 같은 날 중복 호출을 막는다.
  const lastCheckedKeyRef = useRef<string | null>(null);

  const attemptCheckIn = useCallback(async () => {
    // 로그인·카카오 콜백(/auth/*) 직후 리다이렉트될 때 CommonModal이 pathname 변경으로
    // 즉시 닫히는 문제를 막기 위해 /auth 경로에서는 출석을 호출하지 않는다.
    if (
      !isAuthenticated ||
      isLoading ||
      !userId ||
      pathname?.startsWith("/auth")
    ) {
      return;
    }

    const todayKey = toKstDateKey(new Date());
    const attemptKey = `${userId}:${todayKey}`;

    if (lastCheckedKeyRef.current === attemptKey) return;
    lastCheckedKeyRef.current = attemptKey;

    try {
      const status = await checkIn();
      if (status.enabled && status.claimedNow) {
        openAttendanceModal(status, { animateToday: true });
      }
    } catch {
      // 일시적인 네트워크 실패 등이면 다음 visibilitychange나 경로 이동 시 다시 시도할 수 있게 되돌린다.
      lastCheckedKeyRef.current = null;
    }
  }, [
    pathname,
    isAuthenticated,
    isLoading,
    userId,
    checkIn,
    openAttendanceModal,
  ]);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      lastCheckedKeyRef.current = null;
      return;
    }

    if (!isLoading) {
      void attemptCheckIn();
    }
  }, [pathname, isAuthenticated, isLoading, userId, attemptCheckIn]);

  useEffect(() => {
    // 자정을 넘긴 열린 탭으로 돌아왔을 때 KST 날짜가 바뀌었으면 다시 출석을 확인한다.
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void attemptCheckIn();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [attemptCheckIn]);

  return null;
}
