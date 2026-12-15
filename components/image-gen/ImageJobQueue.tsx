"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { toast } from "sonner";
import {
  ChevronDown,
  ChevronUp,
  PanelRightClose,
  PanelRightOpen,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PlainButton } from "@/components/ui/plain-button";
import { Skeleton } from "@/components/ui/skeleton";
import { imageJobQueueHint, saveLayoutHint } from "@/lib/layoutHints";
import { cn } from "@/lib/utils";
import type { ImageJob } from "@/types/imageJob.interfaces";
import {
  useCancelImageJobMutation,
  useImageJobsQuery,
} from "@/queries/image/jobs";
import {
  ImageJobStatusIcon,
  isActiveImageJob,
  useImageJobText,
} from "./imageJobStatus";

const COLLAPSED_STORAGE_KEY = "imageJobQueue.collapsed";

const PANEL_CLASS =
  "min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-card lg:min-h-0";

// 저장소가 막혀 있으면 펼친 채로 둔다.
const readCollapsed = () => {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(COLLAPSED_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

function JobThumbnail({
  job,
  className,
}: {
  job: ImageJob;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex flex-shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted",
        className,
      )}
    >
      {job.image ? (
        <Image
          src={job.image.imageUrl}
          alt=""
          fill
          className="object-cover"
          unoptimized
        />
      ) : (
        <ImageJobStatusIcon job={job} />
      )}
    </div>
  );
}

/**
 * 목록을 받기 전의 자리 표시. 지난번에 패널이 보였을 때만 그때 너비로 나타난다(lib/layoutHints.ts).
 * 없으면 목록이 도착하는 순간 패널이 끼어들며 캔버스가 줄어든다.
 */
function ImageJobQueueSkeleton() {
  return (
    <div
      aria-hidden
      className={cn(
        PANEL_CLASS,
        "hidden in-data-image-job-queue:flex",
        "lg:in-data-[image-job-queue=collapsed]:w-16 lg:in-data-[image-job-queue=open]:w-64 xl:in-data-[image-job-queue=open]:w-80",
      )}
    >
      <div className="hidden flex-col items-center gap-2 py-3 lg:in-data-[image-job-queue=collapsed]:flex">
        <Skeleton className="size-9" />
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="size-10" />
        ))}
      </div>
      <div className="lg:in-data-[image-job-queue=collapsed]:hidden">
        <div className="flex h-14 items-center px-4">
          <Skeleton className="h-4 w-24" />
        </div>
        <div className="space-y-1 border-t border-border p-2 in-data-[image-job-queue=collapsed]:hidden">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="flex items-center gap-3 px-2 py-1.5">
              <Skeleton className="size-11 shrink-0" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 생성 요청 목록. 진행 중인 작업과 최근 24시간 안에 끝난 작업을 보여준다.
 * 로컬 모델의 대기열 작업과 바로 실행하는 클라우드 모델 작업이 함께 나온다.
 * 데스크톱에서는 결과 캔버스 오른쪽 컬럼에 놓여 목록이 길어져도 캔버스를 줄이지 않고,
 * 접으면 썸네일만 남은 좁은 레일이 된다. 모바일에서는 캔버스 아래에 쌓이고 접으면 머리글만 남는다.
 */
export function ImageJobQueue() {
  const t = useTranslations("generate.queue");
  const jobText = useImageJobText();
  const { data: jobs = [], isPending, isSuccess } = useImageJobsQuery();
  const {
    mutate: cancelJob,
    isPending: isCanceling,
    variables: cancelingId,
  } = useCancelImageJobMutation();
  // 첫 렌더에서 바로 읽는다. 서버 렌더와 하이드레이션은 목록이 없어 이 값과 상관없는 자리 표시를 그리므로 어긋나지 않는다.
  // 마운트 뒤에 읽으면 목록이 캐시에 있을 때 펼친 패널이 보였다가 접힌다.
  const [collapsed, setCollapsed] = useState(readCollapsed);

  const layoutHint = imageJobQueueHint(jobs.length, collapsed);
  useEffect(() => {
    if (isSuccess) saveLayoutHint("imageJobQueue", layoutHint);
  }, [isSuccess, layoutHint]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? "1" : "0");
    } catch {}
  };

  if (isPending) return <ImageJobQueueSkeleton />;
  if (jobs.length === 0) return null;

  const activeCount = jobs.filter(isActiveImageJob).length;
  const summary =
    activeCount > 0 ? t("activeCount", { count: activeCount }) : t("recent");

  const handleCancel = (job: ImageJob) => {
    cancelJob(job.id, {
      onSuccess: () =>
        toast.success(t("canceled", { credits: job.creditCost })),
      onError: (error) => toast.error(error.message),
    });
  };

  return (
    <aside
      aria-label={t("title")}
      className={cn(
        PANEL_CLASS,
        "flex lg:transition-[width] lg:duration-200",
        collapsed ? "lg:w-16" : "lg:w-64 xl:w-80",
      )}
    >
      {collapsed && (
        // 데스크톱 레일: 펼치기 버튼과 작업별 썸네일만 세로로 보여준다.
        <div className="hidden min-h-0 flex-1 flex-col items-center gap-2 py-3 lg:flex">
          <Button
            size="icon"
            variant="muted"
            onClick={toggleCollapsed}
            aria-label={t("expand")}
            aria-expanded={false}
          >
            <PanelRightOpen className="size-4" />
          </Button>
          {activeCount > 0 && (
            <span
              className="rounded-full bg-primary px-1.5 py-0.5 text-micro font-semibold leading-none text-primary-foreground"
              title={summary}
            >
              {activeCount}
            </span>
          )}
          <ul className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto border-t border-border px-2 pt-2">
            {jobs.map((job) => (
              <li key={job.id}>
                <PlainButton
                  onClick={toggleCollapsed}
                  title={`${job.prompt}\n${jobText.describe(job)}`}
                  aria-label={`${job.prompt} — ${jobText.describe(job)}`}
                  className="block cursor-pointer rounded-md ring-primary transition-shadow hover:ring-2"
                >
                  <JobThumbnail job={job} className="size-10" />
                </PlainButton>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 머리글: 펼쳤을 때는 항상, 접었을 때는 모바일에서만 보인다 */}
      <div
        className={cn(
          "flex items-center justify-between gap-2 px-4 py-3",
          collapsed ? "lg:hidden" : "border-b border-border",
        )}
      >
        <div className="flex min-w-0 items-baseline gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            {t("title")}
          </h3>
          <span className="truncate text-xs text-muted-foreground">
            {summary}
          </span>
        </div>
        <div className="flex flex-shrink-0 items-center gap-1">
          {!collapsed && (
            <Link
              href="/profile?tab=jobs"
              className="px-1 text-xs font-medium text-primary hover:underline"
            >
              {t("viewAll")}
            </Link>
          )}
          <Button
            size="icon-sm"
            variant="muted"
            onClick={toggleCollapsed}
            aria-label={collapsed ? t("expand") : t("collapse")}
            aria-expanded={!collapsed}
          >
            {collapsed ? (
              <ChevronDown className="size-4" />
            ) : (
              <>
                <ChevronUp className="size-4 lg:hidden" />
                <PanelRightClose className="hidden size-4 lg:block" />
              </>
            )}
          </Button>
        </div>
      </div>

      {!collapsed && (
        <ul className="max-h-80 space-y-1 overflow-y-auto p-2 lg:max-h-none lg:min-h-0 lg:flex-1">
          {jobs.map((job) => {
            const content = (
              <>
                <JobThumbnail job={job} className="size-11" />
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm leading-snug text-foreground">
                    {job.prompt}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {jobText.modelLabel(job)} · {jobText.describe(job)}
                  </p>
                </div>
              </>
            );

            return (
              <li
                key={job.id}
                className="flex items-center gap-1 rounded-lg transition-colors hover:bg-muted/60"
              >
                {/* 완성된 작업은 줄 전체가 게시물 링크다. 좁은 컬럼이라 별도 「보기」 버튼을 두지 않는다. */}
                {job.image ? (
                  <Link
                    href={`/image/${job.image.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3 px-2 py-1.5"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex min-w-0 flex-1 items-center gap-3 px-2 py-1.5">
                    {content}
                  </div>
                )}

                {job.status === "PENDING" && (
                  <Button
                    size="icon-sm"
                    variant="danger-ghost"
                    className="mr-1 flex-shrink-0"
                    disabled={isCanceling && cancelingId === job.id}
                    onClick={() => handleCancel(job)}
                    aria-label={t("cancel")}
                    title={t("cancel")}
                  >
                    <X className="size-4" />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </aside>
  );
}
