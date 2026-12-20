import type { ImageJobKind, ImageJobStatus } from "./imageJob.interfaces";

/** prisma/schema.prisma의 CreditTransactionType과 같은 값 */
export type CreditTransactionType =
  | "OPENING_BALANCE"
  | "SIGNUP_BONUS"
  | "GENERATION_CHARGE"
  | "GENERATION_REFUND"
  | "ATTENDANCE_REWARD"
  | "ADMIN_ADJUSTMENT"
  | "WITHDRAWAL_FORFEIT";

/** 내 크레딧 내역 한 줄. 관리자 메모와 관리자 정보는 싣지 않는다. */
export interface CreditTransaction {
  id: number;
  type: CreditTransactionType;
  /** 부호 있는 변동량(차감은 음수) */
  amount: number;
  /** 이 변동을 반영한 뒤 잔액 */
  balanceAfter: number;
  createdAt: string;
  /** 생성·편집 차감과 환불이 가리키는 생성 요청 */
  job: {
    id: number;
    kind: ImageJobKind;
    model: string;
    status: ImageJobStatus;
    /** 완성된 이미지. 실패·취소했거나 이미지를 지웠으면 null */
    imageId: number | null;
  } | null;
  /** 출석 보상의 KST 날짜("YYYY-MM-DD") */
  attendanceDateKey: string | null;
}

export interface CreditTransactionListResponse {
  success: boolean;
  transactions: CreditTransaction[];
  /** 다음 페이지를 읽을 위치(이 페이지 마지막 행의 id). 더 없으면 null */
  nextCursor: number | null;
}

/** 관리자 화면의 내역 한 줄. 조정한 관리자와 메모를 더한다. */
export interface AdminCreditTransaction extends CreditTransaction {
  memo: string | null;
  admin: { id: number; nickname: string } | null;
}

/**
 * 원장 대사에서 찾는 어긋남.
 * - SUM_MISMATCH: 원장 합계가 현재 잔액과 다르다
 * - LAST_BALANCE_MISMATCH: 마지막 행의 변동 뒤 잔액이 현재 잔액과 다르다
 * - BROKEN_CHAIN: 어떤 행의 변동 뒤 잔액이 이전 행 잔액 + 변동량과 다르다
 * - ROWS_WITHOUT_START: 원장 시작 표시가 없는데 행이 있다
 * - STARTED_WITHOUT_ROWS: 원장 시작 표시가 있는데 행이 없다
 * - NEGATIVE_BALANCE: 잔액이 음수다
 */
export type CreditLedgerIssue =
  | "SUM_MISMATCH"
  | "LAST_BALANCE_MISMATCH"
  | "BROKEN_CHAIN"
  | "ROWS_WITHOUT_START"
  | "STARTED_WITHOUT_ROWS"
  | "NEGATIVE_BALANCE";

/** 한 사용자의 원장 상태. 원장을 시작하지 않은 계정(started=false, 행 없음)은 어긋남이 아니다. */
export interface CreditLedgerState {
  userId: number;
  credits: number;
  /** User.creditLedgerStartedAt이 있는지 */
  started: boolean;
  rowCount: number;
  ledgerSum: number;
  lastBalanceAfter: number | null;
  /** 이전 행과 이어지지 않는 행 수 */
  brokenLinks: number;
}

export interface CreditLedgerCheck extends CreditLedgerState {
  issues: CreditLedgerIssue[];
}

export interface AdminCreditTransactionListResponse {
  success: boolean;
  transactions: AdminCreditTransaction[];
  totalCount: number;
  currentPage: number;
  hasNextPage: boolean;
  /** 이 사용자의 대사 결과 */
  ledger: CreditLedgerCheck;
}

export interface CreditReconciliation {
  checkedUsers: number;
  /** 원장을 시작한 계정 수 */
  startedUsers: number;
  /** 아직 크레딧이 바뀐 적이 없어 원장을 시작하지 않은 계정 수(원장 도입 전 잔액 그대로) */
  notStartedUsers: number;
  mismatches: CreditLedgerCheck[];
}

export interface CreditReconciliationResponse extends CreditReconciliation {
  success: boolean;
}
