"use client";

import { InfiniteImageGallery } from "@/components/gallery/InfiniteImageGallery";
import { Layout } from "@/components/layout/Layout";
import { ImageCreatButton } from "@/components/home/ImageCreatButton";
import { FeaturedSpotlight } from "@/components/home/FeaturedSpotlight";
import { useScrollVisibility } from "@/hooks/use-scroll-visibility";
import { useHeaderStore } from "@/stores/headerStore";
import { ScrollToTopButton } from "@/components/gallery/ScrollToTopButton";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import {
  WIDE_CONTAINER,
  WIDE_PAGE_BLEED,
  WIDE_PAGE_GUTTER,
} from "@/constants/layout.constants";

export function ExploreContent() {
  const t = useTranslations("gallery.explore");
  const { isVisible, handleScrollChange } = useScrollVisibility({
    threshold: 100,
  });
  const setPageScrolled = useHeaderStore((state) => state.setPageScrolled);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  // 이 페이지는 window 가 아니라 Layout.Content 가 스크롤되므로 그 요소를 올린다.
  const scrollToTop = () => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    scrollContainerRef.current?.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  // 다른 페이지로 나가면 헤더를 원래대로 돌려, 다시 들어올 때 맨 위 상태에서 시작하게 한다.
  useEffect(() => () => setPageScrolled(false), [setPageScrolled]);

  return (
    // 스포트라이트 배경이 헤더 뒤까지 깔리도록 스크롤 영역을 헤더 높이만큼 끌어올려 화면 전체를 쓴다.
    // 콘텐츠는 pt-15 로 헤더 아래에서 시작한다. sticky 는 스크롤 영역의 안쪽 여백 기준으로 붙으므로
    // 카테고리 바(top-0)도 헤더 바로 아래에 붙는다. scroll-pt-15 는 헤더에 가려지는 높이를
    // 갤러리 스크롤 계산(카테고리를 바꿨을 때 갤러리 맨 위로 올리기)에 알려 준다.
    <Layout.Content
      className={cn(
        "-mt-15 h-dvh max-h-dvh scroll-pt-15 pt-15",
        WIDE_PAGE_GUTTER,
      )}
      ref={scrollContainerRef}
      onScrollChange={(scrollTop) => {
        handleScrollChange(scrollTop);
        setPageScrolled(scrollTop > 0);
        setShowScrollTop(scrollTop > window.innerHeight);
      }}
    >
      <FeaturedSpotlight />
      <div className={WIDE_CONTAINER}>
        <div className="mb-1 px-1">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {t("title")}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <InfiniteImageGallery
          maintainScrollPosition={true}
          scrollElementRef={scrollContainerRef}
          // 헤더 바로 아래 붙으므로 스크롤한 헤더와 같은 불투명 배경으로 맞춰 이음매를 없앤다
          filterClassName={cn(WIDE_PAGE_BLEED, "bg-background")}
        />
      </div>
      <ImageCreatButton isVisible={isVisible} />
      <ScrollToTopButton isVisible={showScrollTop} onClick={scrollToTop} />
    </Layout.Content>
  );
}
