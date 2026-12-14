import type { AppLocale } from "@/i18n/routing";
import type { Messages } from "@/messages";

// useTranslations·getTranslations의 키를 한국어 메시지 파일 기준으로 검사한다.
declare module "next-intl" {
  interface AppConfig {
    Locale: AppLocale;
    Messages: Messages;
  }
}
