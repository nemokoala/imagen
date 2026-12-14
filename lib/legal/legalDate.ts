import type { AppLocale } from "@/i18n/routing";
import { LEGAL_VERSION } from "@/constants/legal.constants";

/** 약관 시행일(LEGAL_VERSION, YYYY-MM-DD)을 화면 언어의 날짜로 쓴다. 예: 2026년 12월 14일, December 14, 2026 */
export function formatLegalDate(locale: AppLocale): string {
  // 날짜만 있는 값이라 UTC 자정으로 읽고 UTC로 써야 시간대 때문에 하루 밀리지 않는다.
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${LEGAL_VERSION}T00:00:00Z`));
}
