import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import localFont from "next/font/local";
import "../globals.css";
import QueryProviders from "@/providers/QueryProviders";
import { Header } from "@/components/common/CommonHeader";
import { ThemeProvider } from "@/providers/ThemeProvider";
import AuthProvider from "@/providers/AuthProviders";
import { ModalProvider } from "@/providers/ModalProvider";
import { NotificationProvider } from "@/providers/NotificationProvider";
import { AttendanceChecker } from "@/components/attendance/AttendanceChecker";
import { Suspense } from "react";
import { createDefaultMetadata } from "@/lib/metadata";
import { routing } from "@/i18n/routing";
import { StructuredData } from "@/components/seo/StructuredData";
import { LayoutHintRestorer } from "@/components/layout/LayoutHintRestorer";
import { LAYOUT_HINT_SCRIPT } from "@/lib/layoutHints";

const pretendard = localFont({
  src: "../../public/fonts/Pretendard.woff2",
  variable: "--font-pretendard",
  weight: "100 900",
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return createDefaultMetadata(locale);
}

export const viewport: Viewport = {
  // 메타 태그는 CSS 변수를 못 읽어 hex로 둔다. styles/tokens.css의 --background(라이트 zinc-50, 다크 ink-16)와 맞춘다.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fafafa" },
    { media: "(prefers-color-scheme: dark)", color: "#0e0d12" },
  ],
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  // 하위 서버 컴포넌트가 헤더를 읽지 않고도 언어를 알게 한다(정적 렌더링 유지).
  setRequestLocale(locale);
  // 메시지는 Provider를 거쳐 모든 페이지의 HTML에 실린다. metadata 네임스페이스는 서버의
  // generateMetadata에서만, legal(이용약관·처리방침 본문)은 서버 컴포넌트에서만 읽으므로 클라이언트로 보내지 않는다.
  const {
    metadata: _metadata,
    legal: _legal,
    ...clientMessages
  } = await getMessages();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body
        className={`${pretendard.className} ${pretendard.variable} antialiased`}
      >
        {/* 본문보다 먼저 실행돼야 지난 배치대로 자리를 비운 채 첫 화면을 그린다. */}
        <script dangerouslySetInnerHTML={{ __html: LAYOUT_HINT_SCRIPT }} />
        <LayoutHintRestorer />
        <StructuredData type="WebSite" />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <NextIntlClientProvider messages={clientMessages}>
            <QueryProviders>
              <AuthProvider>
                <ModalProvider>
                  <AttendanceChecker />
                  <NotificationProvider>
                    <Suspense fallback={null}>
                      <Header />
                      {children}
                    </Suspense>
                  </NotificationProvider>
                </ModalProvider>
              </AuthProvider>
            </QueryProviders>
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
