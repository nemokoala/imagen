"use client";

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { Loader2 } from "lucide-react";
import { ErrorState } from "@/components/common/ErrorState";
import { getListFooterState } from "@/lib/pagination/listFooter";
import { useTranslations } from "next-intl";

export function ProfileListFooter({
  fetchNextPage,
  isFetching,
  isFetchingNextPage,
  isFetchNextPageError,
}: {
  fetchNextPage: () => void;
  isFetching: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
}) {
  const t = useTranslations("profile.listFooter");
  const { ref, inView } = useInView();
  const { shouldFetchNext, showLoading } = getListFooterState({
    inView,
    isFetching,
    isFetchingNextPage,
    isFetchNextPageError,
  });
  useEffect(() => {
    if (shouldFetchNext) fetchNextPage();
  }, [shouldFetchNext, fetchNextPage]);

  if (isFetchNextPageError) {
    return (
      <ErrorState
        message={t("loadError")}
        onRetry={() => fetchNextPage()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div ref={ref} className="flex h-17 items-center justify-center">
      {showLoading && (
        <span role="status">
          <Loader2
            aria-hidden
            className="size-5 text-muted-foreground motion-safe:animate-spin"
          />
          <span className="sr-only">{t("loading")}</span>
        </span>
      )}
    </div>
  );
}
