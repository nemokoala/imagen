"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import { useInView } from "react-intersection-observer";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
  IMAGE_JOB_STATUS_LABEL,
  ImageJobStatusIcon,
  describeImageJob,
  imageJobModelLabel,
} from "@/components/image-gen/imageJobStatus";

const FILTERS: {
  value: ImageJobHistoryFilter;
  label: string;
  count: (summary: ImageJobHistorySummary) => number;
}[] = [
  { value: "all", label: "전체", count: (s) => s.total },
  { value: "active", label: "진행 중", count: (s) => s.active },
  { value: "succeeded", label: "완성", count: (s) => s.succeeded },
  { value: "failed", label: "실패", count: (s) => s.failed },
  { value: "canceled", label: "취소", count: (s) => s.canceled },
];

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
function jobDetail(job: ImageJob): string | null {
  switch (job.status) {
    case "PENDING":
    case "RUNNING":
      return describeImageJob(job);
    case "SUCCEEDED":
      return job.image ? null : "이미지가 삭제됐어요";
    case "CANCELED":
      return `${job.creditCost} 크레딧 환불`;
    case "FAILED":
    case "EXPIRED":
      return `${job.error ?? "생성 실패"} · ${job.creditCost} 크레딧 환불`;
  }
}

function JobRow({ job }: { job: ImageJob }) {
  const { mutate: cancelJob, isPending: isCanceling } =
    useCancelImageJobMutation();

  const handleCancel = () =>
    cancelJob(job.id, {
      onSuccess: () =>
        toast.success(
          `예약을 취소하고 ${job.creditCost} 크레딧을 돌려드렸어요.`,
        ),
      onError: (error) => toast.error(error.message),
    });

  const detail = jobDetail(job);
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
            {IMAGE_JOB_STATUS_LABEL[job.status]}
          </span>
          {" · "}
          {imageJobModelLabel(job)}
          {" · "}
          {formatDistanceToNow(new Date(job.createdAt), {
            addSuffix: true,
            locale: ko,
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
          취소
        </Button>
      )}
    </li>
  );
}

/**
 * 프로필의 대기열 기록 탭. 대기열(로컬 모델)로 보낸 요청 전체와 크레딧 사용·환불 내역을 보여준다.
 * 클라우드 모델은 그 자리에서 생성하고 대기열을 거치지 않아 여기 나오지 않는다.
 * 그래서 탭 이름을 "생성 요청"이 아니라 "대기열 기록"으로 둔다.
 */
export function UserImageJobHistory() {
  const [filter, setFilter] = useState<ImageJobHistoryFilter>("all");
  const {
    data,
    isLoading,
    isError,
    isPlaceholderData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useImageJobHistoryInfiniteQuery(filter);
  const { ref, inView } = useInView();

  useEffect(() => {
    // 필터를 바꾸는 동안 보이는 이전 결과로는 다음 페이지를 받지 않는다.
    if (inView && hasNextPage && !isPlaceholderData) fetchNextPage();
  }, [inView, hasNextPage, isPlaceholderData, fetchNextPage]);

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
            대기열 기록
          </h2>
          <p className="text-muted-foreground">
            대기열로 보낸 요청과 크레딧 내역이에요.
            {summary && (
              <span className="ml-1.5 text-sm">
                사용{" "}
                <span className="font-medium text-foreground">
                  {summary.spentCredits}
                </span>
                {" · "}예약 중{" "}
                <span className="font-medium text-foreground">
                  {summary.reservedCredits}
                </span>
                {" · "}환불{" "}
                <span className="font-medium text-foreground">
                  {summary.refundedCredits}
                </span>
              </span>
            )}
          </p>
        </div>

        <SegmentedControl
          size="sm"
          aria-label="요청 상태"
          value={filter}
          onValueChange={setFilter}
          // 넘치면 가로로 스크롤한다. 가운데 정렬이면 넘친 왼쪽 끝이 잘려 닿지 않으므로 왼쪽 정렬로 둔다.
          className="scrollbar-hide max-w-full shrink-0 justify-start overflow-x-auto"
        >
          {FILTERS.map((item) => (
            <SegmentedControlItem key={item.value} value={item.value}>
              {item.label}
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
            aria-label="요청 기록 로딩 중"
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
        ) : isError ? (
          <Card className="border-destructive/30 bg-destructive/5 p-8 text-center">
            <p className="text-sm font-medium text-destructive">
              요청 기록을 불러오지 못했습니다.
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              잠시 후 다시 시도해 주세요.
            </p>
          </Card>
        ) : jobs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
            <p className="text-sm font-medium text-foreground">
              {filter === "all"
                ? "아직 대기열로 보낸 요청이 없어요."
                : "이 상태의 요청이 없어요."}
            </p>
            {filter === "all" && (
              <Button asChild size="sm" className="mt-4">
                <Link href="/generate">이미지 생성하기</Link>
              </Button>
            )}
          </div>
        ) : (
          <>
            <ul className={LIST_CLASS}>
              {jobs.map((job) => (
                <JobRow key={job.id} job={job} />
              ))}
            </ul>
            {hasNextPage && (
              <div ref={ref} className="flex justify-center py-6">
                {isFetchingNextPage ? (
                  <Loader2 className="size-5 animate-spin text-muted-foreground" />
                ) : (
                  <div className="h-5" />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
