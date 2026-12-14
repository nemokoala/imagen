import { routing, type AppLocale } from "@/i18n/routing";

/**
 * 주소에서 언어 접두사를 뗀다. "/en/profile" → { locale: "en", prefix: "/en", pathname: "/profile" }.
 * 접두사가 없으면 기본 언어(ko)이고 prefix는 빈 문자열이다.
 */
export function splitLocalePath(path: string): {
  locale: AppLocale;
  prefix: string;
  pathname: string;
} {
  for (const locale of routing.locales) {
    if (locale === routing.defaultLocale) continue;
    const prefix = `/${locale}`;
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return { locale, prefix, pathname: path.slice(prefix.length) || "/" };
    }
  }
  return { locale: routing.defaultLocale, prefix: "", pathname: path };
}
