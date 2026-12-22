"use client";

import type { Ref } from "react";
import { ChevronRight, LogOut } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { PlainButton } from "@/components/ui/plain-button";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { PROFILE_SECTION_ICONS } from "./profileSectionIcons";
import type { ProfileSection } from "./profileSections";
import { useProfileLogout } from "./useProfileLogout";

// 카드가 넘친 부분을 자르므로 포커스 링을 줄 안쪽에 그린다. 바깥에 그리면 가장자리가 잘린다.
const ROW_CLASS =
  "flex w-full items-center gap-3 px-4 py-3.5 font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50";

interface ProfileMenuListProps {
  sections: ProfileSection[];
  /** 항목 오른쪽에 보일 수. 아직 불러오지 못했거나 셀 것이 없는 항목은 비운다. */
  counts: Partial<Record<ProfileSection, number>>;
  ref?: Ref<HTMLElement>;
}

/**
 * 본인 프로필의 좁은 화면(lg 미만) 메뉴. 항목을 누르면 그 항목만 있는 화면으로 들어간다.
 * 항목이 늘어도 아래로 길어질 뿐이라 가로 줄처럼 화면 밖으로 밀려나지 않는다.
 */
export function ProfileMenuList({
  sections,
  counts,
  ref,
}: ProfileMenuListProps) {
  const t = useTranslations("profile.nav");
  const format = useFormatter();
  const pathname = usePathname();

  return (
    <Card variant="flush" className="mb-8 w-full overflow-hidden">
      <nav ref={ref} aria-label={t("label")}>
        <ul role="list" className="divide-y divide-border">
          {sections.map((section) => {
            const Icon = PROFILE_SECTION_ICONS[section];
            const count = counts[section];
            return (
              <li key={section}>
                {/* 화면이 통째로 바뀌므로 기록을 남긴다. 기기의 뒤로 가기로 이 목록에 돌아온다. */}
                <Link
                  href={`${pathname}?tab=${section}`}
                  scroll={false}
                  data-section={section}
                  className={cn(
                    ROW_CLASS,
                    "text-foreground hover:bg-accent/60 focus-visible:bg-accent/60",
                  )}
                >
                  <Icon
                    className="size-5 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">{t(section)}</span>
                  {count !== undefined && (
                    <span className="text-sm font-normal text-muted-foreground tabular-nums">
                      {format.number(count)}
                    </span>
                  )}
                  <ChevronRight
                    className="size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <LogoutRow />
    </Card>
  );
}

function LogoutRow() {
  const { logout, isPending, label } = useProfileLogout();

  return (
    <PlainButton
      onClick={logout}
      disabled={isPending}
      className={cn(
        ROW_CLASS,
        "border-t border-border text-destructive hover:bg-destructive/10 focus-visible:bg-destructive/10 disabled:opacity-50",
      )}
    >
      <LogOut className="size-5 shrink-0" aria-hidden />
      {label}
    </PlainButton>
  );
}
