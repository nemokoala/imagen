import { routing, type AppLocale } from "@/i18n/routing";

/**
 * 주소에서 언어 접두사를 뗀다. "/en/profile" → { locale: "en", prefix: "/en", pathname: "/profile" }.
 * 언어 접두사가 없으면 null이다. 그런 주소는 프록시가 언어를 정해 접두사를 붙인 주소로 보낸다.
 */
export function splitLocalePath(path: string): {
  locale: AppLocale;
  prefix: string;
  pathname: string;
} | null {
  for (const locale of routing.locales) {
    const prefix = `/${locale}`;
    if (path === prefix || path.startsWith(`${prefix}/`)) {
      return { locale, prefix, pathname: path.slice(prefix.length) || "/" };
    }
  }
  return null;
}
