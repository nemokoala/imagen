import { formatDistanceToNow } from "date-fns";
import { useTranslations } from "next-intl";
import {
  Ban,
  CheckCircle2,
  Clock,
  Loader2,
  PowerOff,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { MODEL_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { Model } from "@/types/model.interfaces";
import type { ImageJob, ImageJobStatus } from "@/types/imageJob.interfaces";

export const isActiveImageJob = (job: ImageJob) =>
  job.status === "PENDING" || job.status === "RUNNING";

/** 상태 이름 메시지 키. DB 상태 값(대문자)을 메시지 키(camelCase)로 옮긴다. */
const STATUS_LABEL_KEY = {
  PENDING: "pending",
  RUNNING: "running",
  SUCCEEDED: "succeeded",
  FAILED: "failed",
  CANCELED: "canceled",
  EXPIRED: "expired",
} as const satisfies Record<ImageJobStatus, string>;

/**
 * 한 줄 상태 설명을 무엇으로 그릴지. 서버가 보낸 진행 문장은 번역하지 않고 그대로 쓰므로 text로 두고,
 * 나머지는 generate.jobStatus 메시지 키와 값으로 돌려준다. 문구는 useImageJobText가 화면 언어로 만든다.
 */
export type ImageJobDescription =
  | { text: string }
  | {
      key:
        | "waitingForServerGenerate"
        | "waitingForServerEdit"
        | "startingSoon"
        | "running"
        | "succeeded";
    }
  | { key: "jobsAhead"; values: { count: number } }
  | { key: "succeededAgo"; values: { finishedAt: string } }
  | { key: "canceled" | "failedNoReason"; values: { credits: number } }
  | { key: "failed"; values: { error: string; credits: number } };

/** 대기열 패널과 프로필 기록에서 함께 쓰는 한 줄 상태 설명의 내용 */
export function describeImageJob(job: ImageJob): ImageJobDescription {
  switch (job.status) {
    case "PENDING":
      if (job.waitingForServer) {
        return {
          key:
            job.kind === "EDIT"
              ? "waitingForServerEdit"
              : "waitingForServerGenerate",
        };
      }
      return job.position
        ? { key: "jobsAhead", values: { count: job.position } }
        : { key: "startingSoon" };
    case "RUNNING":
      return job.progress ? { text: job.progress } : { key: "running" };
    case "SUCCEEDED":
      return job.finishedAt
        ? { key: "succeededAgo", values: { finishedAt: job.finishedAt } }
        : { key: "succeeded" };
    case "CANCELED":
      return { key: "canceled", values: { credits: job.creditCost } };
    case "FAILED":
    case "EXPIRED":
      // 실패 사유(job.error)는 서버가 남긴 값이라 번역하지 않는다.
      return job.error
        ? {
            key: "failed",
            values: { error: job.error, credits: job.creditCost },
          }
        : { key: "failedNoReason", values: { credits: job.creditCost } };
  }
}

/**
 * 생성 요청의 상태 이름·모델 이름·한 줄 설명을 화면 언어로 만드는 함수들.
 * 대기열 패널과 프로필 기록이 같은 문구를 쓰도록 여기서 함께 준다.
 */
export function useImageJobText() {
  const t = useTranslations("generate.jobStatus");
  const dateLocale = useDateFnsLocale();

  return {
    statusLabel: (status: ImageJobStatus) =>
      t(`status.${STATUS_LABEL_KEY[status]}`),
    /** 목록에 보일 모델 이름. 편집 요청은 뒤에 "편집"을 붙인다. 모델 이름은 번역하지 않는다. */
    modelLabel: (job: Pick<ImageJob, "model" | "kind">) => {
      const label =
        MODEL_CREDIT_SETTINGS[job.model as Model]?.label ?? job.model;
      return job.kind === "EDIT" ? t("editModel", { model: label }) : label;
    },
    describe: (job: ImageJob) => {
      const description = describeImageJob(job);
      if ("text" in description) return description.text;
      switch (description.key) {
        case "succeededAgo":
          return t("succeededAgo", {
            time: formatDistanceToNow(new Date(description.values.finishedAt), {
              addSuffix: true,
              locale: dateLocale,
            }),
          });
        case "jobsAhead":
        case "canceled":
        case "failedNoReason":
        case "failed":
          return t(description.key, description.values);
        default:
          return t(description.key);
      }
    },
  };
}

export function ImageJobStatusIcon({
  job,
  className = "size-4",
}: {
  job: ImageJob;
  className?: string;
}) {
  switch (job.status) {
    case "PENDING":
      return job.waitingForServer ? (
        <PowerOff className={cn(className, "text-warning")} />
      ) : (
        <Clock className={cn(className, "text-muted-foreground")} />
      );
    case "RUNNING":
      return <Loader2 className={cn(className, "animate-spin text-primary")} />;
    case "SUCCEEDED":
      return <CheckCircle2 className={cn(className, "text-success")} />;
    case "CANCELED":
      return <Ban className={cn(className, "text-muted-foreground")} />;
    case "FAILED":
    case "EXPIRED":
      return <XCircle className={cn(className, "text-destructive")} />;
  }
}
