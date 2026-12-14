import { enUS, ko } from "date-fns/locale";
import type { Locale } from "date-fns";
import { useLocale } from "next-intl";
import type { AppLocale } from "@/i18n/routing";

const DATE_FNS_LOCALES: Record<AppLocale, Locale> = { ko, en: enUS };

/** 화면 언어에 맞는 date-fns 로캘. format·formatDistanceToNow의 locale 옵션에 넘긴다. */
export const getDateFnsLocale = (locale: AppLocale): Locale =>
  DATE_FNS_LOCALES[locale];

/** 클라이언트·서버 컴포넌트에서 현재 언어의 date-fns 로캘 */
export function useDateFnsLocale(): Locale {
  return getDateFnsLocale(useLocale());
}
