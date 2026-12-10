import { PUSH_PROMPT_COOLDOWN_MS } from "@/constants/notification.constants";

/**
 * 웹 푸시를 켤지 묻는 계기.
 * - localGeneration: 로컬 모델 생성·편집 접수. 오래 걸려 화면을 떠나기 쉽다.
 * - cloudGeneration: 클라우드 모델 접수. 몇 초면 끝나 묻지 않는다.
 * - comment: 최상위 댓글 작성. 그 댓글에 답글이 달리면 작성자에게 알림이 간다.
 */
export type PushPromptTrigger =
  "localGeneration" | "cloudGeneration" | "comment";

export interface PushPromptInput {
  /** 브라우저 알림 권한. 웹 푸시를 지원하지 않는 환경이면 null */
  permission: NotificationPermission | null;
  isLoggedIn: boolean;
  trigger: PushPromptTrigger;
  /** [나중에]를 누른 시각(ms). 누른 적이 없거나 값을 읽지 못하면 null */
  lastDismissedAt: number | null;
  now: number;
}

/**
 * 사용자 행동 직후 웹 푸시 사전 안내를 띄워도 되는지 판정한다.
 * 이미 답한 권한(granted·denied)은 브라우저가 다시 묻지 않으므로 default일 때만 묻는다.
 * [나중에]의 7일은 계기와 상관없이 함께 센다. 댓글에서 거절했으면 생성 접수에서도 묻지 않는다.
 */
export function shouldOfferPushPrompt({
  permission,
  isLoggedIn,
  trigger,
  lastDismissedAt,
  now,
}: PushPromptInput): boolean {
  if (permission !== "default") return false;
  if (!isLoggedIn) return false;
  if (trigger === "cloudGeneration") return false;
  if (lastDismissedAt === null) return true;

  const elapsed = now - lastDismissedAt;
  // 저장된 시각이 지금보다 뒤면 시계가 되돌려졌거나 값이 잘못된 것이다.
  // 그대로 믿으면 그 시각 + 7일까지 영영 묻지 않게 되므로 기록이 없는 것으로 본다.
  if (elapsed < 0) return true;
  return elapsed >= PUSH_PROMPT_COOLDOWN_MS;
}

/** localStorage에 남긴 거절 시각 문자열을 읽는다. 숫자가 아니면 기록이 없는 것으로 본다. */
export function parseDismissedAt(raw: string | null): number | null {
  if (raw === null || raw.trim() === "") return null;
  const value = Number(raw);
  return Number.isFinite(value) && value > 0 ? value : null;
}
