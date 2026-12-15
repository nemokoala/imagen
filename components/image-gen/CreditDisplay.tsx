"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Coins } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CreditDisplayProps {
  credit: number;
  isLoading: boolean;
  className?: string;
}

/** 크레딧 숫자. 값이 바뀔 때만 살짝 튀어 알린다. 처음 받은 값까지 튀면 로딩이 끝날 때 깜빡여 보인다. */
function CreditValue({ credit }: { credit: number }) {
  const format = useFormatter();
  const [lastCredit, setLastCredit] = useState(credit);
  const [hasChanged, setHasChanged] = useState(false);
  if (credit !== lastCredit) {
    setLastCredit(credit);
    setHasChanged(true);
  }

  return (
    <motion.span
      key={credit}
      initial={hasChanged ? { scale: 0.9, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      className="font-semibold tabular-nums"
    >
      {format.number(credit)}
    </motion.span>
  );
}

/** 생성 패널 머리에 두는 보유 크레딧 배지. 부족하면 경고색으로 바뀐다. */
export function CreditDisplay({
  credit,
  isLoading,
  className,
}: CreditDisplayProps) {
  const t = useTranslations("generate.credit");
  const isInsufficient = credit !== undefined && credit < 1 && !isLoading;

  return (
    <div
      title={t("label")}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-sm",
        isInsufficient
          ? "border-destructive/40 text-destructive"
          : "border-border bg-background",
        className,
      )}
    >
      <Coins
        className={cn(
          "h-3.5 w-3.5",
          isInsufficient ? "text-destructive" : "text-primary",
        )}
      />
      <span className="sr-only">{t("label")}</span>
      {isLoading ? (
        <Skeleton className="h-3.5 w-9" />
      ) : (
        <CreditValue credit={credit} />
      )}
      <span className="text-xs text-muted-foreground">
        {t("unit", { count: credit ?? 0 })}
      </span>
    </div>
  );
}
