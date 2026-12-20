"use client";

import Image from "next/image";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn, getRatio } from "@/lib/utils";
import { isPointOnContainedImage } from "@/lib/image/containedImageHit";
import { ImageRatio } from "@/types/image.interfaces";

interface ImageFullscreenViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  src: string;
  alt?: string;
  ratio?: ImageRatio;
  className?: string;
}

export function ImageFullscreenViewer({
  open,
  onOpenChange,
  src,
  alt,
  ratio = ImageRatio.RATIO_1_1,
  className,
}: ImageFullscreenViewerProps) {
  const t = useTranslations("common");

  // 전체 화면 모달이라 Radix의 바깥 클릭이 생길 자리가 없다. 그려진 이미지 밖을 누르면 직접 닫는다.
  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const target = event.target;
    if (
      target instanceof HTMLImageElement &&
      isPointOnContainedImage(
        { x: event.clientX, y: event.clientY },
        target.getBoundingClientRect(),
        { width: target.naturalWidth, height: target.naturalHeight },
      )
    ) {
      return;
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        variant="fullscreen"
        showCloseButton={false}
        className={className}
      >
        <DialogTitle className="sr-only">{t("imageViewer.title")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("imageViewer.description")}
        </DialogDescription>

        <div
          className="relative flex h-full w-full items-center justify-center p-4 md:p-8"
          onClick={handleBackdropClick}
        >
          <Button
            type="button"
            variant="overlay"
            size="icon"
            onClick={() => onOpenChange(false)}
            className="absolute top-4 right-4 z-20"
            aria-label={t("actions.close")}
          >
            <X className="h-6 w-6" />
          </Button>

          <div
            className={cn(
              "relative h-full w-full max-h-[92dvh] max-w-[92vw]",
              getRatio(ratio),
            )}
          >
            <Image
              src={src}
              alt={alt ?? t("imageViewer.defaultAlt")}
              fill
              unoptimized
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
