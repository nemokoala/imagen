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
import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";

export const CommonModal = () => {
  const t = useTranslations("common.actions");
  const { isOpen, setIsOpen, modalContent, confirmActionRef, closeActionRef } =
    useModal();
  const pathname = usePathname();

  useEffect(() => {
    if (modalContent.content || modalContent.title) {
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
          "w-fit max-w-screen-sm bg-popover rounded-modal p-6 px-8 gap-1.5 z-[999]",
          modalContent.className,
        )}
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle className="text-center text-foreground font-bold text-lg whitespace-pre-line pt-4">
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
              className="min-w-[100px] w-fit h-9 px-5 text-sm font-semibold"
              onClick={() => {
                closeActionRef.current?.();
                setIsOpen(false);
              }}
            >
              {modalContent.cancelText ?? t("cancel")}
            </Button>
          )}

          <Button
            className="min-w-[100px] w-fit h-9 px-5 text-sm font-semibold"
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
