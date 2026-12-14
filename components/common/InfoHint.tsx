"use client";

import { useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { PlainButton } from "@/components/ui/plain-button";
import { cn } from "@/lib/utils";

interface InfoHintProps {
  /** 아이콘 버튼의 접근성 이름 */
  label: string;
  children: ReactNode;
  className?: string;
}

/**
 * 부가 설명을 숨겨 두는 정보 아이콘. 마우스는 올리면 열리고 벗어나면 닫힌다.
 * Tooltip은 터치에서 열리지 않아 Popover로 만들고, 터치·키보드는 눌러서 열고 닫는다.
 */
export function InfoHint({ label, children, className }: InfoHintProps) {
  const [open, setOpen] = useState(false);
  const lastPointerType = useRef<string>("");

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <PlainButton
          aria-label={label}
          className={cn(
            "inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground",
            className,
          )}
          onPointerDown={(e) => {
            lastPointerType.current = e.pointerType;
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") setOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") setOpen(false);
          }}
          onClick={(e) => {
            // 마우스는 올린 순간 이미 열려 있으므로 클릭으로 닫히지 않게 Popover의 토글을 막는다.
            if (lastPointerType.current === "mouse") e.preventDefault();
            lastPointerType.current = "";
          }}
        >
          <Info className="size-3.5" />
        </PlainButton>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-64 break-keep p-3 text-xs text-muted-foreground"
        // 호버로 열 때 포커스를 빼앗아 입력 중인 프롬프트에서 커서가 빠지지 않게 한다.
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
