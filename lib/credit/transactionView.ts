import type { CreditTransaction } from "@/types/credit.interfaces";

/** 내역 한 줄의 제목. 문구는 messages/<언어>/profile.json의 profile.credits.types.<키>에 둔다. */
export type CreditTransactionTitleKey =
  | "opening"
  | "signup"
  | "generate"
  | "edit"
  | "generateRefund"
  | "editRefund"
  | "attendance"
  | "admin"
  | "withdrawal";

/** 환불한 이유(작업이 끝난 상태). 문구는 profile.credits.refundReasons.<키>에 둔다. */
export type CreditRefundReasonKey = "canceled" | "failed" | "expired";

type Item = Pick<CreditTransaction, "type" | "job">;

/** 종류와 작업 종류(생성·편집)로 제목을 정한다. 작업 정보가 없으면 생성으로 본다. */
export function creditTransactionTitleKey(
  item: Item,
): CreditTransactionTitleKey {
  const isEdit = item.job?.kind === "EDIT";
  switch (item.type) {
    case "OPENING_BALANCE":
      return "opening";
    case "SIGNUP_BONUS":
      return "signup";
    case "GENERATION_CHARGE":
      return isEdit ? "edit" : "generate";
    case "GENERATION_REFUND":
      return isEdit ? "editRefund" : "generateRefund";
    case "ATTENDANCE_REWARD":
      return "attendance";
    case "ADMIN_ADJUSTMENT":
      return "admin";
    case "WITHDRAWAL_FORFEIT":
      return "withdrawal";
  }
}

/** 환불 행이면 작업이 끝난 상태로 이유를 고른다. 환불이 아니거나 알 수 없으면 null. */
export function creditRefundReasonKey(
  item: Item,
): CreditRefundReasonKey | null {
  if (item.type !== "GENERATION_REFUND" || !item.job) return null;
  switch (item.job.status) {
    case "CANCELED":
      return "canceled";
    case "FAILED":
      return "failed";
    case "EXPIRED":
      return "expired";
    default:
      return null;
  }
}

/**
 * 완성된 이미지가 있으면 그 상세 주소. 차감 행만 링크한다.
 * 환불 행은 실패·취소한 작업이라 이미지가 없고, 혹시 있더라도 "돌려받은 크레딧"이 그 이미지를 가리키면 헷갈린다.
 */
export function creditTransactionImageHref(item: Item): string | null {
  if (item.type !== "GENERATION_CHARGE" || item.job?.imageId == null) {
    return null;
  }
  return `/image/${item.job.imageId}`;
}

/**
 * 변동량 표시 규칙. 프로필 내역과 관리자 내역이 같이 쓴다.
 * - signed: 부호를 붙이는지(+50, -10). 기존 잔액은 변동이 아니라 그때 잔액이라 붙이지 않는다.
 * - positive: 들어온 크레딧(지급 색). 기존 잔액은 새로 지급한 것이 아니므로 아니다.
 */
export function creditAmountStyle(
  item: Pick<CreditTransaction, "type" | "amount">,
): { signed: boolean; positive: boolean } {
  if (item.type === "OPENING_BALANCE")
    return { signed: false, positive: false };
  return { signed: true, positive: item.amount > 0 };
}
