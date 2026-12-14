"use client";

import * as Sentry from "@sentry/nextjs";
import { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("common.error");
  const locale = useLocale();

  useEffect(() => {
    // 에러 로깅
    console.error("Application error:", error);
    // digest가 있으면 서버에서 난 오류라 onRequestError가 원본으로 이미 보냈다.
    // 여기 오는 것은 메시지를 지운 사본이라 다시 보내면 같은 오류가 이슈 두 개로 갈린다.
    if (!error.digest) Sentry.captureException(error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6 text-center">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-muted-foreground">{t("description")}</p>
        </div>

        {process.env.NODE_ENV === "development" && (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-left">
            <p className="text-sm font-semibold text-destructive">
              {t("detail")}
            </p>
            <pre className="mt-2 overflow-auto text-xs">{error.message}</pre>
          </div>
        )}

        <div className="flex gap-4 justify-center">
          <Button onClick={reset} variant="default">
            {t("retry")}
          </Button>
          {/* 깨진 화면 상태를 버리도록 클라이언트 이동 대신 새로 불러온다. */}
          <Button
            onClick={() =>
              (window.location.href = getPathname({ href: "/", locale }))
            }
            variant="outline"
          >
            {t("home")}
          </Button>
        </div>
      </div>
    </div>
  );
}
