"use client";

import {
  Coins,
  Images,
  ListChecks,
  LogOut,
  MessageSquare,
  Settings,
  type LucideIcon,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { PlainButton } from "@/components/ui/plain-button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import type { ProfileSection } from "./profileSections";
import { useProfileLogout } from "./useProfileLogout";

const SECTION_ICONS: Record<ProfileSection, LucideIcon> = {
  images: Images,
  comments: MessageSquare,
  jobs: ListChecks,
  credits: Coins,
  settings: Settings,
};

// 링크와 로그아웃 버튼이 같은 줄 모양을 쓴다. 좁은 화면에서는 가로로 늘어서므로 줄바꿈하지 않는다.
// 포커스 링은 탭·PlainButton과 같은 모양이다.
// 좁은 화면에서 가로 줄 오른쪽 끝을 흐리게 하는 폭(px). 카테고리 줄(CategoryFilter)과 같다.
const EDGE_FADE = 40;

const ITEM_CLASS =
  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:w-full";

interface ProfileNavProps {
  sections: ProfileSection[];
  activeSection: ProfileSection;
  /** 본인 프로필에서만 목록 아래에 로그아웃을 둔다. */
  showLogout: boolean;
}

/**
 * 프로필 왼쪽 메뉴. 항목은 `?tab=` 주소로 오른쪽 내용을 바꾼다.
 * 넓은 화면(lg 이상)은 세로 목록으로 내용 옆에 붙어 따라 내려오고, 그보다 좁으면 내용 위에 가로로 늘어서 넘치면 스크롤한다.
 * 태블릿 폭(md)에서 세로 목록을 두면 이미지 목록·필터 줄이 450px 남짓으로 좁아져 lg부터 나눈다.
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
  const scrollerRef = useRef<HTMLDivElement>(null);

  // 좁은 화면에서 가로 줄이 넘치면 열린 항목(예: 끝에 있는 설정)이 화면 밖에 있을 수 있어 보이게 옮긴다.
  // scrollIntoView는 바깥 세로 스크롤까지 움직이므로 이 줄의 가로 위치만 맞춘다.
  // 세로 목록일 때는 넘치지 않아 아무것도 바뀌지 않는다.
  useEffect(() => {
    const scroller = scrollerRef.current;
    const active = scroller?.querySelector<HTMLElement>(
      '[aria-current="page"]',
    );
    if (!scroller || !active) return;
    const bounds = scroller.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    // 오른쪽 끝은 흐리게 처리하므로 그만큼 안쪽까지 들여온다.
    const visibleRight = bounds.right - EDGE_FADE;
    if (item.left < bounds.left) {
      scroller.scrollLeft -= bounds.left - item.left;
    } else if (item.right > visibleRight) {
      scroller.scrollLeft += item.right - visibleRight;
    }
  }, [activeSection]);

  const sectionHref = (section: ProfileSection) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", section);
    return `${pathname}?${params.toString()}`;
  };

  return (
    <div
      ref={scrollerRef}
      // 가로 줄은 스크롤바를 숨기므로 오른쪽 끝을 흐리게 해 항목이 더 있다는 것을 보인다(EDGE_FADE).
      // 끝까지 밀면 마지막 항목이 흐림 밖으로 나오게 같은 폭만큼 오른쪽을 비운다.
      className="scrollbar-hide flex w-full gap-1 overflow-x-auto pr-10 [mask-image:linear-gradient(to_right,#000_calc(100%-40px),transparent)] lg:pr-0 lg:[mask-image:none] lg:sticky lg:top-6 lg:w-56 lg:shrink-0 lg:flex-col lg:self-start lg:overflow-visible"
    >
      <nav aria-label={t("label")}>
        <ul role="list" className="flex gap-1 lg:flex-col">
          {sections.map((section) => {
            const Icon = SECTION_ICONS[section];
            const active = section === activeSection;
            return (
              <li key={section}>
                {/* 항목을 바꿀 때마다 뒤로 가기 기록이 쌓이지 않게 주소를 바꿔 끼운다. */}
                <Link
                  href={sectionHref(section)}
                  replace
                  scroll={false}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    ITEM_CLASS,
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

      {/* 가로 줄일 때는 끝에 두면 화면 밖에 숨으므로 상단 카드에 버튼을 둔다(ProfileHeader). */}
      {showLogout && (
        <div className="hidden lg:block">
          <div aria-hidden className="my-2 h-px bg-border" />
          <LogoutItem />
        </div>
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
