"use client";

import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";

import {
  CHECKED_RADIO_SELECTOR,
  SlidingIndicator,
  useSlidingIndicator,
} from "@/components/ui/sliding-indicator";
import { cn } from "@/lib/utils";

// 여러 값 중 하나를 고르는 세그먼트 컨트롤(비율 선택, 상태 필터 등).
// 탭과 같은 모양(muted 트랙 + 미끄러지는 card 알약)이다. 화면 전환이면 Tabs, 값 선택이면 이것을 쓴다.
//
// Radix ToggleGroup(single)을 쓴다. 항목은 role="radio"·aria-checked로 그려지고,
// 그룹에는 Tab으로 한 번만 들어가 화살표로 항목을 옮기고 Space·Enter로 고른다.

type SegmentedControlSize = "default" | "sm";

const SegmentedControlSizeContext =
  React.createContext<SegmentedControlSize>("default");

const TRACK_SIZE: Record<SegmentedControlSize, string> = {
  default: "gap-1 p-1",
  sm: "gap-0.5 p-0.5",
};

const ITEM_SIZE: Record<SegmentedControlSize, string> = {
  default: "h-9 gap-2 px-3 text-sm",
  sm: "h-7 gap-1.5 px-2.5 text-xs",
};

type SegmentedControlValueProps<T extends string> =
  | {
      /** 고른 항목을 다시 눌러도 해제되지 않는다(기본). */
      allowDeselect?: false;
      value: T;
      onValueChange: (value: T) => void;
    }
  | {
      /** 고른 항목을 다시 누르면 해제되고 null이 온다(갤러리 비율 필터처럼 "전체"가 따로 없을 때). */
      allowDeselect: true;
      value: T | null;
      onValueChange: (value: T | null) => void;
    };

type SegmentedControlProps<T extends string> = Omit<
  ToggleGroupPrimitive.ToggleGroupSingleProps,
  "type" | "value" | "defaultValue" | "onValueChange"
> & {
  size?: SegmentedControlSize;
} & SegmentedControlValueProps<T>;

function SegmentedControl<T extends string>({
  className,
  size = "default",
  children,
  value,
  onValueChange,
  allowDeselect,
  ...props
}: SegmentedControlProps<T>) {
  const groupRef = useSlidingIndicator(CHECKED_RADIO_SELECTOR);

  // Radix는 고른 항목을 다시 누르면 ""를 넘긴다. 해제를 허용할 때만 null로 바꿔 알린다.
  const handleValueChange = (next: string) => {
    if (next) {
      onValueChange(next as T);
    } else if (allowDeselect) {
      (onValueChange as (value: T | null) => void)(null);
    }
  };

  return (
    <SegmentedControlSizeContext.Provider value={size}>
      <ToggleGroupPrimitive.Root
        ref={groupRef}
        type="single"
        data-slot="segmented-control"
        value={value ?? ""}
        onValueChange={handleValueChange}
        className={cn(
          "group/segment relative inline-flex w-fit items-center rounded-lg bg-muted text-muted-foreground",
          TRACK_SIZE[size],
          className,
        )}
        {...props}
      >
        <SlidingIndicator />
        {children}
      </ToggleGroupPrimitive.Root>
    </SegmentedControlSizeContext.Provider>
  );
}

function SegmentedControlItem({
  className,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item>) {
  const size = React.useContext(SegmentedControlSizeContext);

  return (
    <ToggleGroupPrimitive.Item
      data-slot="segmented-control-item"
      // relative: 절대 위치인 알약보다 위에 글자가 그려지게 한다.
      // hover는 enabled일 때만: 고를 수 없는 비율에 마우스를 올려도 글자가 진해지지 않게 한다.
      className={cn(
        "relative inline-flex flex-1 cursor-pointer items-center justify-center rounded-md font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none",
        "enabled:hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-40",
        "data-[state=on]:text-foreground",
        // 알약이 준비되기 전(SSR·하이드레이션 전)에만 항목이 직접 배경을 그린다.
        "data-[state=on]:bg-card data-[state=on]:shadow-sm group-data-[indicator]/segment:data-[state=on]:bg-transparent group-data-[indicator]/segment:data-[state=on]:shadow-none",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        ITEM_SIZE[size],
        className,
      )}
      {...props}
    />
  );
}

export { SegmentedControl, SegmentedControlItem };
