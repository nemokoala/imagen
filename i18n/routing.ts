import { defineRouting } from "next-intl/routing";

// 한국어가 기본이라 기존 주소(/explore 등)를 그대로 두고, 영어만 /en 접두사를 붙인다.
// 접두사 없는 주소에 처음 온 사용자는 Accept-Language를 보고 /en으로 보낸다. 고른 언어는 NEXT_LOCALE 쿠키에 남는다.
export const routing = defineRouting({
  locales: ["ko", "en"],
  defaultLocale: "ko",
  localePrefix: "as-needed",
});

export type AppLocale = (typeof routing.locales)[number];
