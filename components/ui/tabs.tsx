"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cn } from "@/lib/utils";

function Tabs({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

// 선택 알약을 탭 사이로 미끄러뜨린다.
// - Radix가 활성 값을 자식에 알려 주지 않으므로, 트리거의 data-state를 지켜보고 그 자리로 옮긴다.
//   값을 따로 복제해 두지 않아 controlled·uncontrolled 어느 쪽이든 Radix 상태가 기준이다.
// - 위치는 목록 안 좌표(offset*)로 잰다. 화면 좌표로 애니메이션하면 탭 전환과 함께 스크롤이
//   바뀔 때(관리자·프로필) 알약이 위아래로 튄다. 부모 transform의 영향도 받지 않는다.
// - JS가 붙기 전(SSR·하이드레이션 전)에는 트리거가 스스로 알약 배경을 그린다.
//   첫 배치가 끝나면 목록에 data-indicator를 붙여 알약을 이 요소로 넘긴다.
function useSlidingIndicator() {
  const listRef = React.useRef<HTMLDivElement>(null);
  const indicatorRef = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    const place = () => {
      const active = list.querySelector<HTMLElement>(
        ':scope > [role="tab"][data-state="active"]',
      );
      if (!active) {
        list.removeAttribute("data-indicator");
        return;
      }
      indicator.style.width = `${active.offsetWidth}px`;
      indicator.style.height = `${active.offsetHeight}px`;
      indicator.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      indicator.toggleAttribute("data-disabled", active.hasAttribute("data-disabled"));

      if (!list.hasAttribute("data-indicator")) {
        // 첫 배치는 미끄러지면 안 된다. 위치를 먼저 확정(강제 리플로)한 뒤 transition을 켠다.
        void indicator.offsetWidth;
        list.setAttribute("data-indicator", "");
      }
    };

    place();
    // 탭 전환·비활성 변경·트리거 추가/제거(프로필의 "생성 요청" 탭)를 따라간다.
    const mutationObserver = new MutationObserver(place);
    mutationObserver.observe(list, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-state", "data-disabled"],
    });
    // 창 크기·글꼴 로딩으로 탭 너비가 바뀌는 경우
    const resizeObserver = new ResizeObserver(place);
    resizeObserver.observe(list);

    return () => {
      mutationObserver.disconnect();
      resizeObserver.disconnect();
    };
  }, []);

  return { listRef, indicatorRef };
}

function TabsList({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof TabsPrimitive.List>, "ref">) {
  const { listRef, indicatorRef } = useSlidingIndicator();

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      // 생성 페이지 비율 선택·생성 요청 필터와 같은 세그먼트 모양(muted 트랙 + card 알약)으로 맞춘다.
      className={cn(
        "group/tabs-list relative inline-flex h-10 w-fit items-center justify-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span
        ref={indicatorRef}
        aria-hidden
        data-slot="tabs-indicator"
        className={cn(
          "pointer-events-none invisible absolute top-0 left-0 rounded-md bg-card shadow-sm",
          "group-data-[indicator]/tabs-list:visible data-[disabled]:opacity-50",
          // motion-reduce:transition-none은 group 변형보다 우선순위가 낮아 안 먹으므로 motion-safe로 켠다.
          "ease-[cubic-bezier(0.32,0.72,0,1)] motion-safe:group-data-[indicator]/tabs-list:transition-[transform,width,height,opacity] motion-safe:group-data-[indicator]/tabs-list:duration-300",
        )}
      />
      {children}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      // 테마별 값은 토큰이 맡으므로 dark: 변형을 두지 않는다.
      // 비선택은 약한 글자로 두어 선택된 알약과 글자색으로도 구분되게 한다.
      // relative: 절대 위치인 알약보다 위에 글자가 그려지게 한다(알약이 먼저 오는 형제라 DOM 순서로 덮는다).
      className={cn(
        "relative inline-flex h-full flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 py-1 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none",
        "hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
        "data-[state=active]:text-foreground",
        // 알약이 준비되기 전에만 트리거가 직접 배경을 그린다.
        "data-[state=active]:bg-card data-[state=active]:shadow-sm group-data-[indicator]/tabs-list:data-[state=active]:bg-transparent group-data-[indicator]/tabs-list:data-[state=active]:shadow-none",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };
