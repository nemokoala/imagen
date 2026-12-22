"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Button } from "../ui/button";
import { useUserStore } from "@/stores/userStore";
import { Skeleton } from "../ui/skeleton";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LocaleSwitcher } from "./LocaleSwitcher";
import { NotificationPopover } from "./NotificationPopover";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { useHeaderStore } from "@/stores/headerStore";

export const Header = () => {
  const { isAuthenticated, isLoading, user } = useUserStore();
  const t = useTranslations("common.header");
  // 언어 접두사(/en)를 뗀 경로다.
  const pathname = usePathname();
  const isPageScrolled = useHeaderStore((state) => state.isPageScrolled);
  // 랜딩은 흐린 이미지 배경이 헤더 뒤까지 깔리므로, 경계선 없는 반투명 헤더로 배경을 비친다.
  const isLanding = pathname === "/";
  // 탐색은 스포트라이트 배경이 헤더 뒤까지 깔린다. 맨 위에서는 경계 없이 이어 보이게 투명하게 두고,
  // 내려가면 바로 아래 붙는 카테고리 바와 같은 불투명 배경에 경계선 없이 두어 한 덩어리로 보이게 한다.
  // 반투명이면 두 요소가 각자 뒤를 흐려 경계에 이음매가 생긴다.
  const isExplore = pathname === "/explore";

  // 비로그인 상태에서 /generate 로 가면 프록시가 랜딩으로 돌려보내므로 로그인으로 바로 보낸다.
  const navItems = [
    {
      href: "/explore",
      label: t("gallery"),
      active: pathname === "/explore" || pathname.startsWith("/image/"),
    },
    {
      href: isAuthenticated ? "/generate" : "/auth/login",
      label: t("generate"),
      active: pathname === "/generate",
    },
  ];

  return (
    <header
      className={cn(
        "sticky top-0 z-50 flex h-15 w-full items-center justify-between border-b pl-4 pr-3 backdrop-blur-md transition-[background-color,border-color] duration-300 sm:pl-5 sm:pr-4",
        isExplore
          ? cn(
              "border-transparent",
              isPageScrolled ? "bg-background" : "bg-transparent",
            )
          : isLanding
            ? "border-transparent bg-background/25"
            : "border-border/70 bg-background/80",
      )}
    >
      <div className="flex items-center gap-6">
        <Link
          className="flex-shrink-0 cursor-pointer transition-opacity hover:opacity-80"
          href="/"
          aria-label={t("home")}
        >
          <Logo />
        </Link>

        <nav
          aria-label={t("mainMenu")}
          className="hidden items-center gap-1 md:flex"
        >
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                item.active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-2">
        {isLoading ? (
          <Skeleton className="w-10 h-10 rounded-full" />
        ) : !isAuthenticated ? (
          <div className="flex items-center gap-2">
            {/* 비로그인 사용자는 프로필 설정에 들어갈 수 없어 언어·테마를 헤더에서 바꾼다.
                로그인하면 프로필 설정으로 옮겨 헤더에서는 뺀다. */}
            <LocaleSwitcher />
            <ThemeToggle />
            <Button asChild variant="ghost" size="sm">
              <Link href="/auth/login">{t("login")}</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/auth/register">
                <span className="hidden sm:inline">{t("getStarted")}</span>
                <span className="sm:hidden">{t("signUp")}</span>
              </Link>
            </Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {/* 데스크톱은 상단 메뉴로, 모바일은 아이콘 버튼으로 생성 페이지에 들어간다 */}
            <Button
              asChild
              size="icon"
              className="md:hidden"
              aria-label={t("generate")}
            >
              <Link href="/generate">
                <Sparkles className="h-4 w-4" />
              </Link>
            </Button>

            {/* 알림 */}
            <NotificationPopover />

            {/* 메뉴가 프로필과 로그아웃뿐이라 드롭다운 없이 바로 프로필로 간다.
                로그아웃은 프로필(넓은 화면은 왼쪽 메뉴, 좁은 화면은 상단 카드)에, 언어·테마는 프로필 설정에 있다. */}
            <Button
              asChild
              variant="ghost"
              shape="round"
              size="icon"
              className="relative transition-all"
            >
              <Link
                href="/profile"
                aria-label={t("myProfile")}
                aria-current={pathname === "/profile" ? "page" : undefined}
              >
                <ProfileAvatar
                  profileImageUrl={user?.profileImageUrl || ""}
                  nickname={user?.nickname || ""}
                />
              </Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};
