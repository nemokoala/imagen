import { ApiError } from "@/lib/errors/AppError";

/** 관리자가 정할 수 있는 잔액 상한. 잔액 칸(INT)이 넘치지 않게 넉넉히 아래로 둔다. */
export const ADMIN_CREDIT_MAX = 1_000_000_000;
/** 관리자 메모 길이(글자). DB 칸은 VARCHAR(255)다. */
export const ADMIN_CREDIT_MEMO_MAX = 200;

export interface AdminCreditAdjustment {
  /** 화면이 보낸 목표 잔액. 서버가 잠근 현재 잔액과의 차액을 원장에 남긴다. */
  targetCredits: number;
  memo: string | null;
  /**
   * 화면이 목표를 정할 때 본 잔액. 잠근 잔액과 다르면 409로 거절해 다시 확인받는다.
   * 그사이 들어온 생성 차감·환불을 관리자가 모르고 덮어쓰지 않게 한다. 보내지 않으면(null) 확인하지 않는다.
   */
  expectedCredits?: number | null;
}

/**
 * 관리자 크레딧 변경 요청 본문({ credits, memo, expectedCredits })을 읽는다.
 * 소수(1.5)는 Prisma가 INT 칸에 넣지 못해 500이 나므로 여기서 400으로 막는다.
 * 메모는 앞뒤 공백을 지우고, 비면 null이다.
 */
export function parseAdminCreditAdjustment(
  body: unknown,
): AdminCreditAdjustment {
  const { credits, memo, expectedCredits } =
    typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : {};

  if (typeof credits !== "number" || !Number.isInteger(credits)) {
    throw new ApiError("크레딧은 정수여야 합니다.", 400, "INVALID_CREDITS");
  }
  if (credits < 0 || credits > ADMIN_CREDIT_MAX) {
    throw new ApiError(
      "크레딧은 0 이상 1,000,000,000 이하여야 합니다.",
      400,
      "INVALID_CREDITS",
    );
  }

  if (memo !== undefined && memo !== null && typeof memo !== "string") {
    throw new ApiError("메모는 문자열이어야 합니다.", 400, "INVALID_MEMO");
  }
  const trimmed = typeof memo === "string" ? memo.trim() : "";
  // 이모지 같은 글자도 한 글자로 센다(DB VARCHAR는 글자 수로 센다).
  if ([...trimmed].length > ADMIN_CREDIT_MEMO_MAX) {
    throw new ApiError(
      "메모는 200자 이하로 입력해주세요.",
      400,
      "INVALID_MEMO",
    );
  }

  if (
    expectedCredits !== undefined &&
    expectedCredits !== null &&
    (typeof expectedCredits !== "number" ||
      !Number.isInteger(expectedCredits) ||
      expectedCredits < 0)
  ) {
    throw new ApiError(
      "확인한 잔액은 0 이상의 정수여야 합니다.",
      400,
      "INVALID_EXPECTED_CREDITS",
    );
  }

  return {
    targetCredits: credits,
    memo: trimmed || null,
    expectedCredits: expectedCredits ?? null,
  };
}
