import { LIST_LIMIT_MAX } from "@/constants/pagination.constants";

export interface Pagination {
  page: number;
  limit: number;
}

/** 쿼리 값을 1 이상의 정수로 읽는다. 숫자가 아니거나 1보다 작으면 null이다. */
function positiveInt(value: string | null): number | null {
  if (value === null) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) || parsed < 1 ? null : parsed;
}

/**
 * 목록 API의 page·limit 쿼리를 읽는다. 공개 API라 아무 값이나 올 수 있다.
 * - 숫자가 아니거나 1보다 작으면 기본값(page는 1)이다. 그대로 넘기면 Prisma가 거절해 500이 된다.
 * - limit은 상한을 넘으면 상한이다. 상한이 없으면 한 번에 전체 목록을 조인까지 해서 받아 갈 수 있다.
 * - page가 안전한 정수 범위를 넘으면 1이다. 건너뛸 행 수가 정수가 아니게 되어 조회가 실패한다.
 */
export function readPagination(
  params: URLSearchParams,
  {
    defaultLimit,
    maxLimit = LIST_LIMIT_MAX,
  }: { defaultLimit: number; maxLimit?: number },
): Pagination {
  const page = positiveInt(params.get("page"));
  const limit = positiveInt(params.get("limit"));
  return {
    page: page !== null && Number.isSafeInteger(page) ? page : 1,
    limit: Math.min(limit ?? defaultLimit, maxLimit),
  };
}
