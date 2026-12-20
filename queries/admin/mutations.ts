import { FetchUtil } from "@/lib/Fetch.util";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "@/types/user.interfaces";
import type { AdminCreditTransaction } from "@/types/credit.interfaces";
import { adminCreditTransactionsQueryKey } from "./creditLedger";

/**
 * 관리자 크레딧 조정. 목표 잔액과 메모, 화면이 본 잔액을 보내면 서버가 차액을 원장에 남긴다.
 * 화면이 본 잔액이 그사이 바뀌었으면 409(CREDIT_BALANCE_CHANGED)다.
 */
export const useUpdateUserCreditMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      credits,
      memo,
      expectedCredits,
    }: {
      userId: number;
      credits: number;
      memo?: string;
      expectedCredits: number;
    }): Promise<User & { transaction: AdminCreditTransaction | null }> => {
      const response = await FetchUtil.patch(
        `/api/admin/users/${userId}/credit`,
        { credits, memo, expectedCredits },
      );
      return response as User & { transaction: AdminCreditTransaction | null };
    },
    // 성공하면 바뀐 잔액을, 409(잔액이 그사이 바뀜)면 새 잔액을 보여 주도록 실패해도 다시 받는다.
    onSettled: (_, __, { userId }) => {
      // 유저 목록과 그 사용자의 크레딧 내역을 다시 받는다.
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({
        queryKey: adminCreditTransactionsQueryKey(userId),
      });
    },
  });
};
