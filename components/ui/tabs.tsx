"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import {
  SlidingIndicator,
  useSlidingIndicator,
} from "@/components/ui/sliding-indicator";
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

// Radix가 활성 탭을 자식에 알려 주지 않으므로 트리거의 data-state로 찾는다.
const ACTIVE_TAB_SELECTOR = '[role="tab"][data-state="active"]';

function TabsList({
  className,
  children,
  ...props
}: Omit<React.ComponentProps<typeof TabsPrimitive.List>, "ref">) {
  const listRef = useSlidingIndicator(ACTIVE_TAB_SELECTOR);

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      // 생성 페이지 비율 선택·대기열 기록 필터와 같은 세그먼트 모양(muted 트랙 + card 알약)으로 맞춘다.
      className={cn(
        "group/segment relative inline-flex h-10 w-fit items-center justify-center gap-1 rounded-lg bg-muted p-1 text-muted-foreground",
        className,
      )}
      {...props}
    >
      <SlidingIndicator />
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
        // 알약이 준비되기 전에만 트리거가 직접 배경을 그린다(SEGMENT_ACTIVE_FALLBACK의 data-state 판).
        "data-[state=active]:bg-card data-[state=active]:shadow-sm group-data-[indicator]/segment:data-[state=active]:bg-transparent group-data-[indicator]/segment:data-[state=active]:shadow-none",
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
