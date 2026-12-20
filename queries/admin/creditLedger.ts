import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type { AdminCreditTransactionListResponse } from "@/types/credit.interfaces";

export const adminCreditTransactionsQueryKey = (userId: number) =>
  ["admin", "creditTransactions", userId] as const;

/** 관리자 크레딧 관리 창: 한 사용자의 내역(메모 포함)과 대사 결과 */
export const useAdminCreditTransactionsQuery = (
  userId: number,
  page: number,
  limit = 10,
) =>
  useQuery({
    queryKey: [...adminCreditTransactionsQueryKey(userId), page, limit],
    queryFn: async (): Promise<AdminCreditTransactionListResponse> =>
      (await FetchUtil.get(
        `/api/admin/users/${userId}/credit-transactions?page=${page}&limit=${limit}`,
      )) as AdminCreditTransactionListResponse,
    // 페이지를 넘기는 동안 이전 페이지를 남겨 표 높이가 흔들리지 않게 한다.
    placeholderData: keepPreviousData,
    // 대사 결과를 보는 창이라 열 때마다 새로 받는다(기본 1분 캐시를 쓰면 그사이 바뀐 잔액을 놓친다).
    staleTime: 0,
  });
