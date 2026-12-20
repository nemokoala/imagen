"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useModal } from "@/providers/ModalProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";

export const CommonModal = () => {
  const t = useTranslations("common.actions");
  const { isOpen, setIsOpen, modalContent, confirmActionRef, closeActionRef } =
    useModal();
  const pathname = usePathname();
  // 이 창은 여는 버튼(DialogTrigger) 없이 열려서, Radix가 닫을 때 포커스를 돌려줄 곳을 몰라 페이지 처음(body)으로 빠진다.
  // 열 때 포커스가 있던 요소를 기억해 두었다가 닫을 때 돌려준다. 그 요소가 사라졌으면(삭제 뒤 이동 등) 돌려주지 않는다.
  const returnFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (modalContent.content || modalContent.title) {
      returnFocusRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setIsOpen(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalContent]);

  useEffect(() => {
    setIsOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open: boolean) => {
        if (!open && !modalContent.cancelable) {
          confirmActionRef.current?.();
        }
        if (!open && modalContent.cancelable) {
          closeActionRef.current?.();
        }
        setIsOpen(open);
      }}
    >
      <DialogContent
        className={cn(
          "w-fit max-w-screen-sm gap-1.5 z-[999]",
          modalContent.className,
        )}
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          const target = returnFocusRef.current;
          returnFocusRef.current = null;
          if (target?.isConnected) target.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle className="text-center whitespace-pre-line mt-4">
            {modalContent.title}
          </DialogTitle>
        </DialogHeader>

        <div className="text-subtitle text-sm font-normal text-center whitespace-pre-line max-w-full overflow-x-hidden break-words">
          {modalContent.content ?? <span />}
        </div>
        <div className="flex justify-center gap-2.5 mt-2">
          {modalContent.cancelable && (
            <Button
              variant="outline"
              size="sm"
              className="min-w-[100px] w-fit"
              onClick={() => {
                closeActionRef.current?.();
                setIsOpen(false);
              }}
            >
              {modalContent.cancelText ?? t("cancel")}
            </Button>
          )}

          <Button
            size="sm"
            className="min-w-[100px] w-fit"
            onClick={() => {
              confirmActionRef.current?.();
              setIsOpen(false);
            }}
          >
            {modalContent.confirmText ?? t("confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
