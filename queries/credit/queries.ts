import { useInfiniteQuery } from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type { CreditTransactionListResponse } from "@/types/credit.interfaces";

export const creditTransactionsQueryKey = ["creditTransactions"] as const;

/**
 * 프로필 크레딧 내역 탭. 내 크레딧 변동을 최신순으로 이어 받는다.
 * 다음 페이지는 앞 페이지 마지막 행의 id(커서)부터 읽어, 그사이 새 거래가 들어와도 줄이 겹치지 않는다.
 */
export const useCreditTransactionsInfiniteQuery = (limit = 20) =>
  useInfiniteQuery({
    queryKey: [...creditTransactionsQueryKey, limit],
    queryFn: async ({ pageParam }): Promise<CreditTransactionListResponse> =>
      (await FetchUtil.get(
        `/api/users/me/credit-transactions?limit=${limit}${
          pageParam === null ? "" : `&cursor=${pageParam}`
        }`,
      )) as CreditTransactionListResponse,
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    // 탭을 열 때마다 새로 받는다. 생성·출석으로 방금 바뀐 내역이 기본 1분 캐시에 가려지지 않게 한다.
    staleTime: 0,
  });
