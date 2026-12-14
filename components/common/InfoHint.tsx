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
  // 마우스로 연 팝오버인지. 마우스로 열었으면 벗어날 때 닫고, 닫힐 때 포커스를 옮기지 않는다.
  const openedByMouse = useRef(false);

  const openByMouse = () => {
    openedByMouse.current = true;
    setOpen(true);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // Popover가 직접 여는 경우는 터치·키보드로 누른 때뿐이다(마우스 클릭은 onClick에서 막는다).
        if (next) openedByMouse.current = false;
        setOpen(next);
      }}
    >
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
            if (e.pointerType === "mouse" && !open) openByMouse();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse" && openedByMouse.current) {
              setOpen(false);
            }
          }}
          onClick={(e) => {
            // 마우스 클릭은 Popover의 토글을 막고 늘 연다. 올린 순간 이미 열려 있어 토글하면 닫히고,
            // Esc로 닫은 뒤 같은 호버 중에 누르면 다시 열려야 하기 때문이다.
            if (lastPointerType.current === "mouse") {
              e.preventDefault();
              openByMouse();
            }
            lastPointerType.current = "";
          }}
        >
          <Info className="size-3.5" />
        </PlainButton>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="w-64 break-keep p-3 text-xs text-muted-foreground"
        // 호버로 열고 닫을 때 포커스를 옮기면 입력 중인 프롬프트에서 커서가 빠진다.
        // Radix 비모달 Popover는 바깥을 누르지 않고 닫히면 트리거로 포커스를 돌려보내므로 닫힐 때도 막는다.
        // 키보드로 연 경우는 막지 않아 Esc로 닫으면 아이콘으로 돌아온다.
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => {
          if (openedByMouse.current) e.preventDefault();
        }}
      >
        {children}
      </PopoverContent>
    </Popover>
  );
}
