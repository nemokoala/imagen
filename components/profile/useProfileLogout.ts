"use client";

import { useLocale, useTranslations } from "next-intl";
import { toast } from "sonner";
import { getPathname } from "@/i18n/navigation";
import { useLogoutMutation } from "@/queries/auth/mutations";
import { useUserStore } from "@/stores/userStore";

/**
 * 프로필의 로그아웃. 넓은 화면은 왼쪽 메뉴 아래, 좁은 화면은 상단 카드에 버튼이 있고 둘 다 이것을 쓴다.
 * 좁은 화면의 메뉴는 가로로 넘쳐 스크롤되는 줄이라 끝에 두면 화면 밖에 숨는다.
 */
export function useProfileLogout() {
  const t = useTranslations("profile.nav");
  const locale = useLocale();
  const logout = useUserStore((state) => state.logout);
  const logoutMutation = useLogoutMutation(
    () => {
      logout();
      toast.success(t("logoutSuccess"));
      // 사용자별로 캐시한 쿼리가 남지 않게 새로 불러온다
      window.location.href = getPathname({ href: "/", locale });
    },
    (error) => {
      toast.error(t("logoutError"));
      console.error("로그아웃 에러:", error);
    },
  );

  return {
    logout: () => logoutMutation.mutate(),
    isPending: logoutMutation.isPending,
    label: logoutMutation.isPending ? t("loggingOut") : t("logout"),
  };
}
