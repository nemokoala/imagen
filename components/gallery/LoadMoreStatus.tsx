"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface LoadMoreStatusProps {
  isFetchingNextPage: boolean;
  error: Error | null;
  hasNextPage: boolean;
  imagesLength: number;
  totalImages: number;
  onRetry: () => void;
  loadMoreRef: (node?: Element | null) => void;
  /** 감지 요소 높이(px). 미리 불러오는 거리는 InfiniteImageGallery가 정한다. */
  detectHeight: number;
}

export function LoadMoreStatus({
  isFetchingNextPage,
  error,
  hasNextPage,
  imagesLength,
  totalImages,
  onRetry,
  loadMoreRef,
  detectHeight,
}: LoadMoreStatusProps) {
  const t = useTranslations("gallery.loadMore");
  return (
    <>
      {/*
        다음 페이지 감지 요소. 목록 맨 아래에 붙여, 이 높이 + rootMargin 안으로 바닥이
        가까워지면 다음 페이지를 부른다. 바닥에 붙여 두어야 스크롤바를 끌어 곧바로 바닥으로
        가도 감지 요소를 건너뛰지 않는다.
      */}
      <div
        ref={loadMoreRef}
        style={{
          backgroundColor: "transparent",
          position: "absolute",
          height: `${detectHeight}px`,
          bottom: 0,
          left: 0,
          right: 0,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          paddingTop: "2rem",
          paddingBottom: "2rem",
          pointerEvents: "none",
        }}
        className="flex justify-center"
      >
        {isFetchingNextPage ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            <span>{t("loading")}</span>
          </div>
        ) : error ? (
          <div className="text-center">
            <p className="text-destructive mb-4">
              {error instanceof Error ? error.message : t("error")}
            </p>
            <Button onClick={onRetry}>{t("retry")}</Button>
          </div>
        ) : !hasNextPage && imagesLength > 0 ? (
          <div className="text-center text-sm text-muted-foreground">
            <p>{t("allLoaded")}</p>
            <p className="text-xs mt-1">{t("total", { count: totalImages })}</p>
          </div>
        ) : null}
      </div>
    </>
  );
}
