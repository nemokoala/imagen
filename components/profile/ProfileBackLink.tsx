"use client";

import type { MouseEvent } from "react";
import { ArrowLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { isPreviousProfileMenu } from "./profileSections";

// Navigation API. 없는 브라우저에서는 전 기록을 알 수 없어 메뉴 주소로 바꿔 끼운다.
type WindowWithNavigation = {
  navigation?: {
    entries: () => { url: string | null }[];
    currentEntry: { index: number } | null;
  };
};

function readPreviousUrl(): string | null | undefined {
  const { navigation } = window as unknown as WindowWithNavigation;
  if (!navigation?.currentEntry) return undefined;
  return navigation.entries()[navigation.currentEntry.index - 1]?.url;
}

/** 좁은 화면에서 연 항목 위의 "프로필" 버튼. 메뉴 목록(ProfileMenuList)으로 돌아간다. */
export function ProfileBackLink() {
  const t = useTranslations("profile.nav");
  const pathname = usePathname();
  const router = useRouter();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    // 새 탭으로 여는 클릭은 링크 동작에 맡긴다.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    if (!isPreviousProfileMenu(readPreviousUrl(), window.location.href)) return;
    event.preventDefault();
    router.back();
  };

  return (
    <Button asChild variant="muted" size="sm" className="-ml-2 mb-4">
      <Link href={pathname} replace scroll={false} onClick={handleClick}>
        <ArrowLeft className="size-4" aria-hidden />
        {t("back")}
      </Link>
    </Button>
  );
}
