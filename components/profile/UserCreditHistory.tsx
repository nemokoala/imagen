"use client";

import { Link } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { format as formatDate, formatDistanceToNow } from "date-fns";
import {
  CalendarCheck,
  Gift,
  ImageIcon,
  LogOut,
  PencilLine,
  ShieldCheck,
  Undo2,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { ProfileListFooter } from "./ProfileListFooter";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useCreditTransactionsInfiniteQuery } from "@/queries/credit/queries";
import { useImageJobText } from "@/components/image-gen/imageJobStatus";
import {
  creditAmountStyle,
  creditRefundReasonKey,
  creditTransactionImageHref,
  creditTransactionTitleKey,
  type CreditTransactionTitleKey,
} from "@/lib/credit/transactionView";
import type { CreditTransaction } from "@/types/credit.interfaces";

const TITLE_ICON: Record<CreditTransactionTitleKey, LucideIcon> = {
  opening: Wallet,
  signup: Gift,
  generate: ImageIcon,
  edit: PencilLine,
  generateRefund: Undo2,
  editRefund: Undo2,
  attendance: CalendarCheck,
  admin: ShieldCheck,
  withdrawal: LogOut,
};

// 생성 요청 탭과 같은 모양: 한 테두리 안에서 구분선으로 나눈다.
const LIST_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";
const ROW_CLASS = "flex items-center gap-3 px-4 py-2.5";

function CreditRow({ item }: { item: CreditTransaction }) {
  const t = useTranslations("profile.credits");
  const format = useFormatter();
  const dateLocale = useDateFnsLocale();
  const jobText = useImageJobText();

  const titleKey = creditTransactionTitleKey(item);
  const Icon = TITLE_ICON[titleKey];
  const refundReason = creditRefundReasonKey(item);
  const href = creditTransactionImageHref(item);

  // 제목 아래 줄: 무엇 때문인지(모델·환불 이유·출석 날짜) · 언제
  const details = [
    titleKey === "opening" ? t("openingDetail") : null,
    item.job ? jobText.modelLabel(item.job) : null,
    refundReason ? t(`refundReasons.${refundReason}`) : null,
    item.attendanceDateKey
      ? t("attendanceDetail", {
          date: formatDate(
            new Date(`${item.attendanceDateKey}T00:00:00`),
            "PPP",
            { locale: dateLocale },
          ),
        })
      : null,
    formatDistanceToNow(new Date(item.createdAt), {
      addSuffix: true,
      locale: dateLocale,
    }),
  ].filter((detail): detail is string => detail !== null);

  // 기존 잔액은 변동이 아니라 그때 잔액이라 부호와 지급 색을 붙이지 않는다(관리자 내역과 같은 규칙).
  const amountStyle = creditAmountStyle(item);
  const amount = format.number(
    item.amount,
    amountStyle.signed ? { signDisplay: "exceptZero" } : undefined,
  );

  const body = (
    <>
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
        <Icon aria-hidden className="size-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">
          {t(`types.${titleKey}`)}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {details.join(" · ")}
        </p>
      </div>
      <div className="shrink-0 text-right">
        <p
          className={cn(
            "text-sm font-semibold tabular-nums",
            amountStyle.positive ? "text-success" : "text-foreground",
          )}
        >
          {amount}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
          {t("balance", { balance: format.number(item.balanceAfter) })}
        </p>
      </div>
    </>
  );

  // 완성된 이미지를 만든 차감이면 행 전체를 이미지 상세로 가는 링크로 둔다.
  if (href) {
    return (
      <li>
        <Link
          href={href}
          className={cn(
            ROW_CLASS,
            "outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60",
          )}
        >
          {body}
        </Link>
      </li>
    );
  }
  return <li className={ROW_CLASS}>{body}</li>;
}

/**
 * 프로필의 크레딧 내역 탭. 크레딧 원장(CreditTransaction)을 최신순으로 보여 준다.
 * 원장을 도입하기 전의 변동은 없고, 그때 잔액이 "기존 잔액" 한 줄로 맨 아래에 있다.
 */
export function UserCreditHistory() {
  const t = useTranslations("profile.credits");
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useCreditTransactionsInfiniteQuery();

  const items = data?.pages.flatMap((page) => page.transactions) ?? [];

  return (
    <div className="w-full">
      <div className="mb-4 w-full">
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          {t("title")}
        </h2>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>

      {isLoading ? (
        <ul
          className={LIST_CLASS}
          aria-busy="true"
          aria-label={t("loadingLabel")}
        >
          {[...Array(4)].map((_, i) => (
            <li key={i} className={ROW_CLASS}>
              <Skeleton className="size-10 shrink-0 rounded-md" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-48" />
              </div>
              <Skeleton className="h-8 w-16" />
            </li>
          ))}
        </ul>
      ) : isError && !isFetchNextPageError ? (
        <ErrorState
          message={t("loadError")}
          onRetry={() => void refetch()}
          isRetrying={isFetching}
        />
      ) : items.length === 0 ? (
        <EmptyState
          title={t("empty")}
          description={t("emptyDescription")}
          action={
            <Button asChild size="sm">
              <Link href="/generate">{t("generate")}</Link>
            </Button>
          }
        />
      ) : (
        <>
          <ul className={LIST_CLASS}>
            {items.map((item) => (
              <CreditRow key={item.id} item={item} />
            ))}
          </ul>
          {hasNextPage && (
            <ProfileListFooter
              fetchNextPage={fetchNextPage}
              isFetching={isFetching}
              isFetchingNextPage={isFetchingNextPage}
              isFetchNextPageError={isFetchNextPageError}
            />
          )}
        </>
      )}
    </div>
  );
}
