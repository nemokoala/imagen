"use client";

import {
  useGetGalleryImagesInfiniteQuery,
  useGetUserImagesInfiniteQuery,
} from "@/queries/image/queries";
import { useRef, useEffect, useMemo, useState, useCallback } from "react";
import { useWindowWidth } from "@/hooks/use-window-width";
import { MasonryColumn, MasonryColumnItem } from "./MasonryColumn";
import { LoadMoreStatus } from "./LoadMoreStatus";
import { useScrollStore } from "@/stores/scrollStore";
import { useScrollObserver } from "@/hooks/use-scroll-observer";
import { CategoryFilter } from "./CategoryFilter";
import { Skeleton } from "../ui/skeleton";
import { useUrlParams } from "@/hooks/use-url-params";
import { useInView } from "react-intersection-observer";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { cn, parseAspectRatio } from "@/lib/utils";

/** 갤러리 카드 목표 폭(px)과 열 개수 범위 */
const TARGET_COLUMN_WIDTH = 300;
const MIN_COLUMNS = 2;
const MAX_COLUMNS = 5;

/**
 * 한 번에 불러오는 이미지 수. 미리 불러오는 거리가 페이지 높이에 비례하므로 이 값이 작으면
 * PC(5열)에서 빠르게 내릴 때 바닥에 자주 막힌다. 카드는 화면 근처만 그리므로(가상 스크롤)
 * 늘려도 이미지 다운로드는 늘지 않는다.
 */
const GALLERY_PAGE_SIZE = 30;

/**
 * 바닥까지 남은 거리가 "페이지 평균 높이 × 이 비율"보다 짧아지면 다음 페이지를 부른다.
 * 이 거리가 한 페이지가 늘리는 높이보다 길면 바닥까지 한 번에 내렸을 때 받은 페이지로
 * 거리를 다 못 채워 한 페이지를 더 부른다. 다음 페이지 높이는 모르므로 평균보다 짧게 잡는다.
 */
const LOAD_AHEAD_PAGE_RATIO = 0.8;
/** 다음 페이지 감지에 쓰는 IntersectionObserver rootMargin(px). 미리 불러오는 거리에 포함된다. */
const LOAD_MORE_ROOT_MARGIN = 200;

interface InfiniteImageGalleryProps {
  userId?: number;
  onScrollChange?: (scrollTop: number) => void;
  scrollElementRef?: React.RefObject<HTMLDivElement | null>;
  maintainScrollPosition?: boolean;
  /** 필터 툴바에 덧붙일 클래스 (예: 스크롤 컨테이너 여백만큼 넓히기) */
  filterClassName?: string;
}

export function InfiniteImageGallery({
  userId,
  scrollElementRef,
  maintainScrollPosition = false,
  filterClassName,
}: InfiniteImageGalleryProps) {
  const t = useTranslations("gallery");
  const parentRef = useRef<HTMLDivElement>(null);
  const scrollElement = scrollElementRef || parentRef;
  const { getParam, setParam, removeParam } = useUrlParams();

  // URL에서 카테고리 상태 가져오기
  const categoryStr = getParam("categories");
  const selectedCategories = useMemo(
    () => categoryStr?.split(",").filter(Boolean) || [],
    [categoryStr],
  );

  // URL에서 검색어 상태 가져오기
  const search = getParam("search") || "";
  const setSearch = (value: string) => {
    if (value) {
      setParam("search", value);
    } else {
      removeParam("search");
    }
  };

  // URL에서 비율 필터 상태 가져오기
  const ratio = getParam("ratio") || undefined;
  const handleToggleRatio = useCallback(
    (value: string) => {
      if (ratio === value) {
        removeParam("ratio");
      } else {
        setParam("ratio", value);
      }
    },
    [ratio, setParam, removeParam],
  );

  // 선택된 카테고리를 콤마로 구분된 문자열로 변환 (비어있으면 undefined)
  const categoryParam =
    selectedCategories.length > 0 ? selectedCategories.join(",") : undefined;

  const galleryQuery = useGetGalleryImagesInfiniteQuery(
    GALLERY_PAGE_SIZE,
    Boolean(!userId),
    categoryParam,
    search || undefined,
    ratio,
  );
  const userQuery = useGetUserImagesInfiniteQuery(
    userId || 0,
    GALLERY_PAGE_SIZE,
    categoryParam,
    search || undefined,
    ratio,
  );

  const {
    data,
    error,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isPlaceholderData,
    refetch,
  } = userId ? userQuery : galleryQuery;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const { setScrollPos, scrollPos } = useScrollStore();
  const [containerWidth, setContainerWidth] = useState(0);
  const [scrollEl, setScrollEl] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setScrollEl(scrollElement.current);
  }, [scrollElement]);

  // 다음 페이지는 감지 요소가 보인다고 IntersectionObserver가 알려 온 순간(onChange)에만 부른다.
  // inView 상태를 effect에서 읽으면, 새 페이지가 그려진 직후에도 그리기 전에 잰 true가 남아 있어
  // 감지 요소가 이미 화면 밖으로 밀려났는데 한 페이지를 더 부르는 일이 있었다.
  // 받는 중·이전 필터 결과를 보여 주는 중·실패한 뒤·끝까지 받은 뒤에는 관찰을 멈춘다(skip).
  // 관찰을 다시 시작하면 새 레이아웃 기준으로 첫 결과를 다시 알려 주므로, 받은 뒤에도
  // 감지 요소가 보이면(화면이 아직 덜 찼으면) 이어서 다음 페이지를 부른다.
  // 실패하면 자동으로 다시 부르지 않고 LoadMoreStatus의 "다시 시도"를 기다린다.
  const canFetchNextPage =
    !!hasNextPage && !isFetchingNextPage && !isPlaceholderData && !error;
  const { ref: inViewRef } = useInView({
    root: scrollEl,
    rootMargin: `${LOAD_MORE_ROOT_MARGIN}px`,
    skip: !canFetchNextPage,
    onChange: (inView) => {
      if (inView && canFetchNextPage) fetchNextPage();
    },
  });

  // 모든 페이지의 이미지를 하나의 배열로 합치기
  const images = useMemo(
    () => data?.pages.flatMap((page) => page.images) || [],
    [data?.pages],
  );
  const totalImages = data?.pages[0]?.totalCount || 0;

  const width = useWindowWidth();

  const gap = 8;

  // 열 개수는 창 폭이 아니라 갤러리 폭으로 정한다. 어느 페이지에 들어가도
  // 카드가 비슷한 크기(TARGET_COLUMN_WIDTH 근처)가 되도록 2~5열 사이에서 고른다.
  const columnCount = useMemo(() => {
    if (containerWidth === 0) return 4; // 첫 측정 전
    const fit = Math.floor(
      (containerWidth + gap) / (TARGET_COLUMN_WIDTH + gap),
    );
    return Math.min(MAX_COLUMNS, Math.max(MIN_COLUMNS, fit));
  }, [containerWidth, gap]);

  // 카테고리 토글 핸들러 (URL 업데이트)
  const handleToggleCategory = useCallback(
    (slug: string) => {
      const newCategories = selectedCategories.includes(slug) ? [] : [slug];
      setParam("categories", newCategories.join(","));
    },
    [selectedCategories, setParam],
  );

  // 전체 선택 (초기화)
  const handleSelectAll = useCallback(() => {
    removeParam("categories");
  }, [removeParam]);

  // 필터(카테고리 · 검색어 · 비율)가 바뀌었을 때 스크롤 처리.
  // - 갤러리 시작점보다 위를 보고 있으면 스크롤을 건드리지 않는다.
  // - 아래를 보고 있으면 결과 영역만 잠깐 감춘 사이에 갤러리 시작점으로 옮긴다.
  //   필터 툴바는 상단에 붙어 있어 제자리에 보이므로 화면이 튀어 보이지 않는다.
  //   (부드러운 스크롤은 결과가 바뀔 때 가상 스크롤이 위치를 다시 잡으면서 끊긴다)
  const filterKey = `${categoryParam ?? ""}|${search}|${ratio ?? ""}`;
  const prevFilterKeyRef = useRef(filterKey);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (prevFilterKeyRef.current === filterKey) return;
    prevFilterKeyRef.current = filterKey;

    const scroller = scrollElement.current;
    const container = containerRef.current;
    if (!scroller || !container) return;

    // 스크롤 영역 위쪽이 헤더에 가려지는 페이지(탐색)는 scroll-padding-top 으로 그 높이를 알려 준다.
    // 그만큼 덜 올려야 헤더 아래에 붙은 카테고리 바가 첫 줄을 가리지 않는다.
    const obscuredTop =
      parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
    const galleryTop =
      container.getBoundingClientRect().top -
      scroller.getBoundingClientRect().top +
      scroller.scrollTop -
      obscuredTop;
    if (scroller.scrollTop <= galleryTop + 1) return;

    const contentEl = contentRef.current;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!contentEl || reduceMotion) {
      scroller.scrollTo({ top: galleryTop });
      return;
    }

    contentEl.style.opacity = "0";
    const timer = window.setTimeout(() => {
      scroller.scrollTo({ top: galleryTop });
      contentEl.style.opacity = "";
    }, 180);
    return () => {
      window.clearTimeout(timer);
      contentEl.style.opacity = "";
    };
  }, [filterKey, scrollElement]);

  // ref callback - useCallback으로 메모이제이션하여 무한 루프 방지
  const containerRefCallback = useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    if (node) {
      const measuredWidth = node.clientWidth;
      setContainerWidth((prev) =>
        measuredWidth !== prev ? measuredWidth : prev,
      );
    }
  }, []);

  // width나 columnCount 변경 시 크기 재측정
  useEffect(() => {
    if (containerRef.current) {
      const measuredWidth = containerRef.current.getBoundingClientRect().width;
      setContainerWidth((prev) =>
        measuredWidth !== prev ? measuredWidth : prev,
      );
    } else if (width > 0) {
      setContainerWidth((prev) => (width !== prev ? width : prev));
    }
  }, [width, columnCount, gap, images]);

  // 컬럼 너비 계산
  const columnWidth = useMemo(() => {
    if (containerWidth === 0) return 0;
    const totalGap = gap * (columnCount - 1);
    return (containerWidth - totalGap) / columnCount;
  }, [containerWidth, columnCount, gap]);

  // 이미지를 컬럼별로 분배 (가장 짧은 컬럼에 배치)
  const columns = useMemo(() => {
    if (columnWidth === 0) return [];
    const cols: MasonryColumnItem[][] = Array.from(
      { length: columnCount },
      () => [],
    );
    const colHeights = new Array(columnCount).fill(0);

    images.forEach((image, index) => {
      const aspectRatio = parseAspectRatio(image.size);
      const itemHeight = Math.round(columnWidth / aspectRatio);
      const shortestCol = colHeights.indexOf(Math.min(...colHeights));
      cols[shortestCol].push({
        image,
        height: itemHeight,
        originalIndex: index,
      });
      colHeights[shortestCol] += itemHeight + gap;
    });

    return cols;
  }, [images, columnCount, columnWidth, gap]);

  // 전체 높이 계산 (가장 긴 컬럼 기준)
  const maxColumnHeight = useMemo(() => {
    if (columns.length === 0) return 0;
    return Math.max(
      ...columns.map((col) =>
        col.reduce((sum, item) => sum + item.height + gap, 0),
      ),
    );
  }, [columns, gap]);

  useScrollObserver(scrollElement, {
    onScrollChange: (scrollTop) => {
      setScrollPos(scrollTop);
    },
  });

  // 다음 페이지 감지 요소의 높이. rootMargin과 합친 값이 미리 불러오는 거리가 된다.
  // 페이지 평균 높이로 잡아, 세로가 낮은 이미지가 많거나 열이 많아 한 페이지가 짧아지면 함께 줄어든다.
  const pageCount = data?.pages.length ?? 0;
  const loadMoreDetectHeight = useMemo(() => {
    if (pageCount === 0 || maxColumnHeight === 0) return 1;
    const averagePageHeight = maxColumnHeight / pageCount;
    return Math.max(
      1,
      Math.round(
        averagePageHeight * LOAD_AHEAD_PAGE_RATIO - LOAD_MORE_ROOT_MARGIN,
      ),
    );
  }, [maxColumnHeight, pageCount]);

  const hasStatus =
    isFetchingNextPage || error || (!hasNextPage && images.length > 0);
  const containerHeight = maxColumnHeight + (hasStatus ? 150 : 50);

  // 공통 콘텐츠
  const content = (
    <div
      ref={contentRef}
      aria-busy={isPlaceholderData}
      className={cn(
        "transition-opacity duration-[180ms] ease-out",
        // 새 필터 결과를 받는 동안 이전 결과를 흐리게 남겨 둔다
        isPlaceholderData && "pointer-events-none opacity-40",
      )}
      style={{
        height: `${containerHeight}px`,
        minHeight: "100dvh",
        width: "100%",
        position: "relative",
        marginTop: "0.7rem",
      }}
    >
      {isLoading ? (
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {[...Array(20)].map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-xl" />
          ))}
        </div>
      ) : images.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center animate-in fade-in slide-in-from-bottom-4 duration-700">
          <div className="mb-6 flex size-20 items-center justify-center rounded-2xl border border-border bg-card">
            <Search className="size-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold text-foreground mb-2">
            {t("empty.title")}
          </h3>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            {search
              ? t.rich("empty.search", {
                  search,
                  query: (chunks) => (
                    <span className="font-semibold text-foreground">
                      {chunks}
                    </span>
                  ),
                  br: () => <br />,
                })
              : selectedCategories.length > 0
                ? t("empty.category")
                : t("empty.none")}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", gap: `${gap}px` }}>
          {columns.map((colItems, colIndex) => (
            <MasonryColumn
              key={colIndex}
              items={colItems}
              scrollElement={scrollElement}
              gap={gap}
              columnWidth={columnWidth}
              initialOffset={maintainScrollPosition ? scrollPos : undefined}
            />
          ))}
        </div>
      )}

      <LoadMoreStatus
        isFetchingNextPage={isFetchingNextPage}
        error={error}
        hasNextPage={hasNextPage}
        imagesLength={images.length}
        totalImages={totalImages}
        onRetry={refetch}
        loadMoreRef={inViewRef}
        detectHeight={loadMoreDetectHeight}
      />
    </div>
  );

  // 외부 스크롤 컨테이너를 사용하는 경우
  if (scrollElementRef) {
    return (
      <div className="w-full relative" ref={containerRefCallback}>
        <CategoryFilter
          selectedCategories={selectedCategories}
          handleSelectAll={handleSelectAll}
          handleToggleCategory={handleToggleCategory}
          search={search}
          setSearch={setSearch}
          selectedRatio={ratio}
          onToggleRatio={handleToggleRatio}
          className={filterClassName}
        />
        {content}
      </div>
    );
  }

  // 자체 스크롤 컨테이너를 사용하는 경우
  return (
    <div
      className="w-full flex flex-col flex-1 min-h-0 rounded-lg"
      ref={containerRefCallback}
    >
      <CategoryFilter
        selectedCategories={selectedCategories}
        handleSelectAll={handleSelectAll}
        handleToggleCategory={handleToggleCategory}
        search={search}
        setSearch={setSearch}
        className={filterClassName}
      />
      <div
        ref={parentRef}
        className="w-full flex-1 min-h-0 overflow-auto rounded-lg scrollbar-hide"
        style={{ contain: "strict" }}
      >
        {content}
      </div>
    </div>
  );
}
