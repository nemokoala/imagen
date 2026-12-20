"use client";

import { useLocale } from "next-intl";
import { useTransition } from "react";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

/**
 * 같은 페이지를 다른 언어 주소로 바꾼다. 비로그인 헤더의 언어 선택과 프로필 설정이 함께 쓴다.
 * 언어 주소로 가면 프록시가 고른 언어를 NEXT_LOCALE 쿠키에 남겨, 접두사 없는 주소도 그 언어로 보낸다.
 */
export function useChangeLocale() {
  const locale = useLocale() as AppLocale;
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const changeLocale = (next: AppLocale) => {
    if (next === locale) return;
    // 필터·탭 같은 검색 조건은 그대로 둔다.
    const href = `${pathname}${window.location.search}`;
    startTransition(() => {
      router.replace(href, { locale: next, scroll: false });
    });
  };

  return { locale, changeLocale, isPending };
}
