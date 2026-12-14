"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";

// 루트 레이아웃까지 대신 그리므로 번역 공급자(NextIntlClientProvider) 밖이다. 주소의 언어 접두사로 고른다.
const COPY = {
  ko: {
    title: "일시적인 오류가 발생했습니다",
    description:
      "일시적인 문제가 발생했습니다. 페이지를 새로고침하거나 잠시 후 다시 시도해주세요.",
    detail: "에러 상세:",
    retry: "다시 시도",
    home: "홈으로 이동",
  },
  en: {
    title: "Something went wrong",
    description:
      "A temporary problem occurred. Refresh the page or try again in a moment.",
    detail: "Error details:",
    retry: "Try again",
    home: "Go home",
  },
};

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const pathname = usePathname();
  const locale = /^\/en(\/|$)/.test(pathname ?? "") ? "en" : "ko";
  const copy = COPY[locale];

  useEffect(() => {
    // 글로벌 에러 로깅
    console.error("Global application error: ", error);
    // 서버에서 난 오류(digest 있음)는 onRequestError가 이미 보냈다(app/[locale]/error.tsx 참고).
    if (!error.digest) Sentry.captureException(error);

    // 청크 로드 에러 감지 및 자동 새로고침
    const handler = (event: ErrorEvent) => {
      const isChunkError =
        event.message &&
        (event.message.includes("Loading chunk") ||
          event.message.includes("minified react error"));

      if (isChunkError) {
        console.log("New version detected. Reloading...");
        window.location.reload();
      }
    };

    window.addEventListener("error", handler);
    return () => window.removeEventListener("error", handler);
  }, [error]);

  return (
    <html lang={locale}>
      <body>
        <div className="flex min-h-screen flex-col items-center justify-center p-4 bg-background">
          <div className="w-full max-w-md space-y-6 text-center">
            <div className="space-y-2">
              <h1 className="text-4xl font-bold tracking-tight">
                {copy.title}
              </h1>
              <p className="text-muted-foreground">{copy.description}</p>
            </div>

            {process.env.NODE_ENV === "development" && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-left">
                <p className="text-sm font-semibold text-destructive">
                  {copy.detail}
                </p>
                <pre className="mt-2 overflow-auto text-xs">
                  {error.message}
                </pre>
              </div>
            )}

            <div className="flex gap-4 justify-center">
              <Button onClick={reset} variant="default">
                {copy.retry}
              </Button>
              <Button
                onClick={() =>
                  (window.location.href = locale === "en" ? "/en" : "/")
                }
                variant="outline"
              >
                {copy.home}
              </Button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
