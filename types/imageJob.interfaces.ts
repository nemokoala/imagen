import { ImageRatio } from "./image.interfaces";

export type ImageJobStatus =
  "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELED" | "EXPIRED";

export type ImageJobKind = "GENERATE" | "EDIT";

export interface ImageJob {
  id: number;
  kind: ImageJobKind;
  model: string;
  prompt: string;
  /** 사용자가 프롬프트 보정을 켰는지 */
  enhancePrompt: boolean;
  /** 실행할 때 보정한 묘사. 아직 보정 전이거나 보정하지 못했으면 null */
  enhancedPrompt: string | null;
  ratio: ImageRatio;
  status: ImageJobStatus;
  creditCost: number;
  progress: string | null;
  error: string | null;
  /** 내 앞에 남은 작업 수. PENDING일 때만 값이 있다. */
  position: number | null;
  /** AI 서버가 꺼져 있어 기다리는 중이다. */
  waitingForServer: boolean;
  /** size는 실제 크기("864x1216"). 편집 결과는 ratio(가장 가까운 비율)와 모양이 다를 수 있다. */
  image: {
    id: number;
    imageUrl: string;
    ratio: ImageRatio;
    size: string;
  } | null;
  createdAt: string;
  finishedAt: string | null;
  expiresAt: string;
}

export interface ImageJobsResponse {
  success: boolean;
  jobs: ImageJob[];
}

export type ImageJobHistoryFilter =
  "all" | "active" | "succeeded" | "failed" | "canceled";

export interface ImageJobHistorySummary {
  total: number;
  active: number;
  succeeded: number;
  /** FAILED + EXPIRED */
  failed: number;
  canceled: number;
  /** 완성된 요청에 쓴 크레딧 */
  spentCredits: number;
  /** 진행 중인 요청에 먼저 잡아 둔 크레딧 */
  reservedCredits: number;
  /** 실패·취소·만료로 돌려받은 크레딧 */
  refundedCredits: number;
}

export interface ImageJobHistoryResponse {
  success: boolean;
  jobs: ImageJob[];
  totalCount: number;
  currentPage: number;
  hasNextPage: boolean;
  summary: ImageJobHistorySummary;
}

export interface EnqueueImageJobResponse {
  success: boolean;
  job: ImageJob;
}
