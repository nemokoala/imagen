"use client";

import { useEffect } from "react";
import { useInView } from "react-intersection-observer";
import { Loader2 } from "lucide-react";
import { ErrorState } from "@/components/common/ErrorState";

export function ProfileListFooter({
  fetchNextPage,
  isFetching,
  isFetchNextPageError,
}: {
  fetchNextPage: () => void;
  isFetching: boolean;
  isFetchNextPageError: boolean;
}) {
  const { ref, inView } = useInView();
  useEffect(() => {
    // 실패 시 감지 영역이 계속 보여도 자동 재요청하지 않는다.
    if (inView && !isFetching && !isFetchNextPageError) fetchNextPage();
  }, [inView, isFetching, isFetchNextPageError, fetchNextPage]);

  if (isFetchNextPageError) {
    return (
      <ErrorState
        message="다음 목록을 불러오지 못했습니다."
        onRetry={() => fetchNextPage()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div ref={ref} className="flex h-17 items-center justify-center">
      {isFetching && (
        <span role="status">
          <Loader2
            aria-hidden
            className="size-5 text-muted-foreground motion-safe:animate-spin"
          />
          <span className="sr-only">다음 목록을 불러오는 중</span>
        </span>
      )}
    </div>
  );
}
