import type { Metadata } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import "./globals.css";
import { NotFoundContent } from "@/components/common/NotFoundContent";
import { ThemeProvider } from "@/providers/ThemeProvider";

// 어느 경로에도 맞지 않는 주소(/ko/없는-주소, /en/없는-주소)의 404. 접두사 없는 주소는 프록시가 먼저 언어 주소로 보낸다.
// 루트 레이아웃이 app/[locale] 아래에 있어 공통 404를 레이아웃으로 만들 수 없으므로 Next의 global-not-found를 쓴다.
// 라우팅 단계에서 그려 404 상태를 돌려준다. 언어 레이아웃의 not-found로 그리면 레이아웃의 Suspense가 먼저
// 응답을 흘려보내 200이 된다. 레이아웃을 거치지 않으므로 글꼴·테마·번역 공급자를 여기서 직접 둔다.
// 언어는 프록시(next-intl)가 정해 둔 요청 언어를 따른다.

const pretendard = localFont({
  src: "../public/fonts/Pretendard.woff2",
  variable: "--font-pretendard",
  weight: "100 900",
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata.notFound");
  return { title: t("title"), description: t("description") };
}

export default async function GlobalNotFound() {
  const locale = await getLocale();
  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${pretendard.className} ${pretendard.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider>
            <NotFoundContent className="min-h-dvh" />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
