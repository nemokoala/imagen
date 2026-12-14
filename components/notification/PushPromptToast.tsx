"use client";

import { PlainButton } from "@/components/ui/plain-button";
import { BellRing, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface PushPromptToastProps {
  toastId: string | number;
  title: string;
  description: string;
  /** 클릭 핸들러 안에서 바로 브라우저 권한을 요청해야 하므로 다른 일보다 먼저 부른다. */
  onEnable: () => void;
  onLater: () => void;
}

/**
 * 웹 푸시 사전 안내 토스트.
 * sonner 기본 토스트는 제목·설명과 버튼을 한 줄에 두어 설명이 좁게 눌리므로,
 * 글은 위에 넓게 두고 버튼은 아래 오른쪽에 따로 둔다.
 */
export function PushPromptToast({
  toastId,
  title,
  description,
  onEnable,
  onLater,
}: PushPromptToastProps) {
  const t = useTranslations("notification.prompt");

  return (
    <div className="relative w-full rounded-lg border border-border bg-popover p-4 text-popover-foreground shadow-lg">
      <PlainButton
        aria-label={t("close")}
        onClick={() => toast.dismiss(toastId)}
        className="absolute top-2 right-2 rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </PlainButton>

      <div className="flex gap-3 pr-5">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary-soft-foreground">
          <BellRing className="h-4 w-4" />
        </div>
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold leading-snug">{title}</p>
          <p className="text-note leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            onLater();
            toast.dismiss(toastId);
          }}
        >
          {t("later")}
        </Button>
        <Button
          size="sm"
          onClick={() => {
            onEnable();
            toast.dismiss(toastId);
          }}
        >
          {t("enable")}
        </Button>
      </div>
    </div>
  );
}
