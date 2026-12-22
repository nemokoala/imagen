"use client";

import { LogOut } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { PlainButton } from "@/components/ui/plain-button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { PROFILE_SECTION_ICONS } from "./profileSectionIcons";
import type { ProfileSection } from "./profileSections";
import { useProfileLogout } from "./useProfileLogout";

// 링크와 로그아웃 버튼이 같은 줄 모양을 쓴다. 포커스 링은 탭·PlainButton과 같은 모양이다.
const ITEM_CLASS =
  "flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50";

interface ProfileNavProps {
  sections: ProfileSection[];
  activeSection: ProfileSection;
  /** 본인 프로필에서만 목록 아래에 로그아웃을 둔다. */
  showLogout: boolean;
}

/**
 * 내용 옆에 붙는 프로필 메뉴. 항목은 `?tab=` 주소로 옆의 내용을 바꾼다.
 * 넓은 화면(lg 이상)은 세로 목록으로 내용을 따라 내려온다.
 * 태블릿 폭(md)에서 세로 목록을 두면 이미지 목록·필터 줄이 450px 남짓으로 좁아져 lg부터 나눈다.
 *
 * 그보다 좁은 화면에서는 남의 프로필만 이 메뉴를 쓴다(본인은 ProfileMenuList). 항목이 이미지·댓글 둘뿐이라
 * 내용 위에 반씩 나눠 놓는다. 목록을 먼저 보여 주면 작가의 이미지를 보러 온 사람이 한 번 더 눌러야 한다.
 */
export function ProfileNav({
  sections,
  activeSection,
  showLogout,
}: ProfileNavProps) {
  const t = useTranslations("profile.nav");
  // 언어 접두사를 뗀 경로다. 남의 프로필(/profile/12)에서도 같은 주소에 머문다.
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sectionHref = (section: ProfileSection) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", section);
    return `${pathname}?${params.toString()}`;
  };

  return (
    <div className="w-full lg:sticky lg:top-6 lg:w-56 lg:shrink-0 lg:self-start">
      <nav aria-label={t("label")}>
        <ul role="list" className="flex gap-1 lg:flex-col">
          {sections.map((section) => {
            const Icon = PROFILE_SECTION_ICONS[section];
            const active = section === activeSection;
            return (
              <li key={section} className="flex-1">
                {/* 항목을 바꿀 때마다 뒤로 가기 기록이 쌓이지 않게 주소를 바꿔 끼운다. */}
                <Link
                  href={sectionHref(section)}
                  replace
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    ITEM_CLASS,
                    "justify-center lg:justify-start",
                    active
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {t(section)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {showLogout && (
        <>
          <div aria-hidden className="mt-3 mb-2 h-px bg-border" />
          <LogoutItem />
        </>
      )}
    </div>
  );
}

function LogoutItem() {
  const { logout, isPending, label } = useProfileLogout();

  return (
    <PlainButton
      onClick={logout}
      disabled={isPending}
      className={cn(
        ITEM_CLASS,
        "text-destructive hover:bg-destructive/10 disabled:opacity-50",
      )}
    >
      <LogOut className="size-4" aria-hidden />
      {label}
    </PlainButton>
  );
}
