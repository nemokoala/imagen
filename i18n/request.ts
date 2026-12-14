import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";
import { loadMessages } from "@/messages";
import { routing } from "./routing";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    messages: await loadMessages(locale),
    // 날짜·시간은 서비스 기준인 한국 시간으로 보여 준다. 서버 렌더와 브라우저 결과가 어긋나지 않게 고정한다.
    timeZone: "Asia/Seoul",
  };
});
