import { defineRouting } from "next-intl/routing";

// 모든 언어가 접두사를 단다(/ko/explore, /en/explore). 언어를 늘려도 주소 규칙이 같다.
// 접두사 없는 주소(/explore, 메일·푸시·카카오 콜백 링크 등)는 프록시가 NEXT_LOCALE 쿠키,
// 없으면 Accept-Language를 보고 /ko나 /en으로 보낸다. 둘 다 맞지 않으면 기본 언어(ko)다.
export const routing = defineRouting({
  locales: ["ko", "en"],
  defaultLocale: "ko",
  localePrefix: "always",
  // hreflang은 메타데이터(localeAlternates)가 siteConfig.url 기준으로 한 벌만 낸다. 켜 두면 미들웨어가
  // 요청 호스트·프로토콜로 만든 Link 헤더를 한 벌 더 붙여, 프록시 뒤에서 http/https가 어긋날 수 있다.
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];
