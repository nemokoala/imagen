"use client";

import { useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { formatDistanceToNow } from "date-fns";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { ProfileListFooter } from "./ProfileListFooter";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";
import type {
  ImageJob,
  ImageJobHistoryFilter,
  ImageJobHistorySummary,
} from "@/types/imageJob.interfaces";
import {
  useCancelImageJobMutation,
  useImageJobHistoryInfiniteQuery,
} from "@/queries/image/jobs";
import {
  ImageJobStatusIcon,
  useImageJobText,
} from "@/components/image-gen/imageJobStatus";

// 필터 이름은 메시지 파일의 profile.jobs.filters.<value>에 둔다.
const FILTERS: {
  value: ImageJobHistoryFilter;
  count: (summary: ImageJobHistorySummary) => number;
}[] = [
  { value: "all", count: (s) => s.total },
  { value: "active", count: (s) => s.active },
  { value: "succeeded", count: (s) => s.succeeded },
  { value: "failed", count: (s) => s.failed },
  { value: "canceled", count: (s) => s.canceled },
];

type JobsTranslator = ReturnType<typeof useTranslations<"profile.jobs">>;
type ImageJobText = ReturnType<typeof useImageJobText>;

// 상태는 알약 배지 대신 글자색으로만 구분한다.
const STATUS_TEXT_CLASS: Record<ImageJob["status"], string> = {
  PENDING: "text-muted-foreground",
  RUNNING: "text-primary",
  SUCCEEDED: "text-success",
  FAILED: "text-destructive",
  EXPIRED: "text-destructive",
  CANCELED: "text-muted-foreground",
};

// 행은 카드로 띄우지 않고 한 테두리 안에서 구분선으로 나눈다(작성한 댓글 목록과 같은 모양).
const LIST_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

/** 상태 다음에 붙는 짧은 설명. 상태 이름과 겹치는 말("완성", "취소됨")은 빼고 남은 정보만 둔다. */
function jobDetail(
  job: ImageJob,
  t: JobsTranslator,
  jobText: ImageJobText,
): string | null {
  switch (job.status) {
    case "PENDING":
    case "RUNNING":
      return jobText.describe(job);
    case "SUCCEEDED":
      return job.image ? null : t("imageDeleted");
    case "CANCELED":
      return t("refunded", { credits: job.creditCost });
    case "FAILED":
    case "EXPIRED":
      // job.error는 서버가 남긴 실패 사유라 그대로 보인다.
      return `${job.error ?? t("generationFailed")} · ${t("refunded", { credits: job.creditCost })}`;
  }
}

function JobRow({ job }: { job: ImageJob }) {
  const t = useTranslations("profile.jobs");
  const dateLocale = useDateFnsLocale();
  const jobText = useImageJobText();
  const { mutate: cancelJob, isPending: isCanceling } =
    useCancelImageJobMutation();

  const handleCancel = () =>
    cancelJob(job.id, {
      onSuccess: () =>
        toast.success(t("cancelSuccess", { credits: job.creditCost })),
      onError: (error) => toast.error(error.message),
    });

  const detail = jobDetail(job, t, jobText);
  const body = (
    <>
      <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
        {job.image ? (
          <Image
            src={job.image.imageUrl}
            alt=""
            fill
            className="object-cover"
            sizes="40px"
            unoptimized
          />
        ) : (
          <ImageJobStatusIcon job={job} className="size-4" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-foreground" title={job.prompt}>
          {job.prompt}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          <span className={cn("font-medium", STATUS_TEXT_CLASS[job.status])}>
            {jobText.statusLabel(job.status)}
          </span>
          {" · "}
          {jobText.modelLabel(job)}
          {" · "}
          {formatDistanceToNow(new Date(job.createdAt), {
            addSuffix: true,
            locale: dateLocale,
          })}
          {detail && ` · ${detail}`}
        </p>
      </div>
    </>
  );

  // 완성된 이미지가 있으면 행 전체를 이미지 상세로 가는 링크로 둔다.
  if (job.image) {
    return (
      <li>
        <Link
          href={`/image/${job.image.id}`}
          className="flex items-center gap-3 px-4 py-2.5 outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60"
        >
          {body}
        </Link>
      </li>
    );
  }

  return (
    <li className="flex items-center gap-3 px-4 py-2.5">
      {body}
      {job.status === "PENDING" && (
        <Button
          size="sm"
          variant="ghost"
          className="shrink-0 text-muted-foreground hover:text-destructive"
          disabled={isCanceling}
          onClick={handleCancel}
        >
          {t("cancel")}
        </Button>
      )}
    </li>
  );
}

/**
 * 프로필의 생성 요청 탭. 생성·편집 요청 전체와 크레딧 사용·환불 내역을 보여준다.
 * 로컬 모델은 대기열을 거치고 클라우드 모델은 바로 실행하지만, 둘 다 생성 요청(ImageJob)으로 기록돼 여기 나온다.
 */
export function UserImageJobHistory() {
  const t = useTranslations("profile.jobs");
  const [filter, setFilter] = useState<ImageJobHistoryFilter>("all");
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    isPlaceholderData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useImageJobHistoryInfiniteQuery(filter);

  const firstPage = data?.pages[0];
  const summary = firstPage?.summary;
  const jobs = data?.pages.flatMap((page) => page.jobs) ?? [];

  return (
    <div className="w-full">
      {/* 상태 필터는 위의 프로필 탭(화면 전환)과 구분되게 작은 크기로 제목 줄 오른쪽에 둔다.
          좁은 화면에서는 제목 아래로 내려 왼쪽에 붙인다. */}
      <div className="mb-4 flex w-full flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h2 className="mb-2 text-2xl font-bold text-foreground">
            {t("title")}
          </h2>
          <p className="text-muted-foreground">
            {t("description")}
            {summary && (
              <span className="ml-1.5 text-sm">
                {t.rich("summary", {
                  spent: summary.spentCredits,
                  reserved: summary.reservedCredits,
                  refunded: summary.refundedCredits,
                  num: (chunks) => (
                    <span className="font-medium text-foreground">
                      {chunks}
                    </span>
                  ),
                })}
              </span>
            )}
          </p>
        </div>

        <SegmentedControl
          size="sm"
          aria-label={t("filterLabel")}
          value={filter}
          onValueChange={setFilter}
          // 넘치면 가로로 스크롤한다. 가운데 정렬이면 넘친 왼쪽 끝이 잘려 닿지 않으므로 왼쪽 정렬로 둔다.
          className="scrollbar-hide max-w-full shrink-0 justify-start overflow-x-auto"
        >
          {FILTERS.map((item) => (
            <SegmentedControlItem key={item.value} value={item.value}>
              {t(`filters.${item.value}`)}
              {summary && (
                <span className="tabular-nums opacity-70">
                  {item.count(summary)}
                </span>
              )}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>

      {/* 필터를 바꾸는 동안에는 이전 결과를 흐리게 남겨 둔다(높이가 바뀌지 않게) */}
      <div
        aria-busy={isPlaceholderData}
        className={cn("transition-opacity", isPlaceholderData && "opacity-50")}
      >
        {isLoading ? (
          <ul
            className={LIST_CLASS}
            aria-busy="true"
            aria-label={t("loadingLabel")}
          >
            {[...Array(4)].map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-2.5">
                <Skeleton className="size-10 shrink-0 rounded-md" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-full max-w-md" />
                  <Skeleton className="h-3 w-48" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError && !isFetchNextPageError ? (
          <ErrorState
            message={t("loadError")}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : jobs.length === 0 ? (
          <EmptyState
            title={filter === "all" ? t("emptyAll") : t("emptyFiltered")}
            action={
              filter === "all" && (
                <Button asChild size="sm">
                  <Link href="/generate">{t("generate")}</Link>
                </Button>
              )
            }
          />
        ) : (
          <>
            <ul className={LIST_CLASS}>
              {jobs.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
            {hasNextPage && !isPlaceholderData && (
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
    </div>
  );
}
