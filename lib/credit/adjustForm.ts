import { ADMIN_CREDIT_MAX } from "./adminAdjustment";

/**
 * 관리자 조정 폼에 보일 목표 잔액. target이 null이면 관리자가 아직 손대지 않은 것이라 최신 잔액을 따른다.
 * 손댄 값(지운 빈 칸 포함)은 잔액이 바뀌어도 그대로 둔다. 내역을 다시 받을 때마다 입력이 지워지지 않게 한다.
 */
export function adjustTargetValue(
  target: string | null,
  currentCredits: number,
): string {
  return target ?? String(currentCredits);
}

/**
 * 「현재 → 목표(차액)」 안내. 차액은 늘 최신 잔액으로 계산한다.
 * 목표가 0 이상 상한 이하의 정수가 아니면 둘 다 null이다(서버의 parseAdminCreditAdjustment와 같은 범위).
 */
export function adjustFormPreview(
  value: string,
  currentCredits: number,
): { target: number | null; delta: number | null } {
  const target = Number(value);
  const valid =
    value.trim() !== "" &&
    Number.isInteger(target) &&
    target >= 0 &&
    target <= ADMIN_CREDIT_MAX;
  return valid
    ? { target, delta: target - currentCredits }
    : { target: null, delta: null };
}
