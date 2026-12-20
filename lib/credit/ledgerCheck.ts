import type {
  CreditLedgerIssue,
  CreditLedgerState,
} from "@/types/credit.interfaces";

/**
 * 한 사용자의 원장 상태에서 어긋남을 찾는다.
 *
 * 원장은 계정마다 처음 크레딧이 바뀔 때 시작한다(기초 잔액 행 또는 가입 지급 행).
 * 그 전까지는 행도 시작 표시도 없고 잔액은 원장 도입 전 값 그대로라 어긋남이 아니다.
 * 원장을 시작한 계정은 세 값이 모두 현재 잔액과 맞아야 한다.
 * - 행 합계: 첫 행이 그때 잔액 전체(기초 잔액·가입 지급)를 담으므로 합계가 곧 잔액이다.
 * - 마지막 행의 변동 뒤 잔액
 * - 행마다 이전 행 잔액 + 변동량 = 변동 뒤 잔액 (첫 행은 이전 잔액을 0으로 본다)
 * 배포 틈에 옛 코드가 차감해 차감 행 없이 환불 행만 있는 작업도, 그 차감이 기초 잔액에 들어가 있으므로 위 셋이 맞는다.
 */
export function ledgerIssues(state: CreditLedgerState): CreditLedgerIssue[] {
  const issues: CreditLedgerIssue[] = [];
  if (state.credits < 0) issues.push("NEGATIVE_BALANCE");

  if (!state.started) {
    if (state.rowCount > 0) issues.push("ROWS_WITHOUT_START");
    return issues;
  }
  if (state.rowCount === 0) {
    issues.push("STARTED_WITHOUT_ROWS");
    return issues;
  }

  if (state.ledgerSum !== state.credits) issues.push("SUM_MISMATCH");
  if (state.lastBalanceAfter !== state.credits) {
    issues.push("LAST_BALANCE_MISMATCH");
  }
  if (state.brokenLinks > 0) issues.push("BROKEN_CHAIN");
  return issues;
}

/**
 * 한 사용자의 원장 행(id 순서)을 대사에 쓸 값으로 줄인다: 행 수, 합계, 마지막 행 잔액,
 * 이전 행 잔액 + 변동량이 변동 뒤 잔액과 다른 행 수(첫 행은 이전 잔액을 0으로 본다).
 */
export function summarizeLedger(
  user: { id: number; credits: number; started: boolean },
  rows: { amount: number; balanceAfter: number }[],
): CreditLedgerState {
  let ledgerSum = 0;
  let previousBalance = 0;
  let brokenLinks = 0;
  for (const row of rows) {
    ledgerSum += row.amount;
    if (previousBalance + row.amount !== row.balanceAfter) brokenLinks += 1;
    previousBalance = row.balanceAfter;
  }
  return {
    userId: user.id,
    credits: user.credits,
    started: user.started,
    rowCount: rows.length,
    ledgerSum,
    lastBalanceAfter: rows.at(-1)?.balanceAfter ?? null,
    brokenLinks,
  };
}
