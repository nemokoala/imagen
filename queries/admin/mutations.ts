import { FetchUtil } from "@/lib/Fetch.util";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { User } from "@/types/user.interfaces";
import type { AdminCreditTransaction } from "@/types/credit.interfaces";
import { adminCreditTransactionsQueryKey } from "./creditLedger";

/** 관리자 크레딧 조정. 목표 잔액과 메모를 보내면 서버가 차액을 원장에 남긴다. */
export const useUpdateUserCreditMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      credits,
      memo,
    }: {
      userId: number;
      credits: number;
      memo?: string;
    }): Promise<User & { transaction: AdminCreditTransaction | null }> => {
      const response = await FetchUtil.patch(
        `/api/admin/users/${userId}/credit`,
        { credits, memo },
      );
      return response as User & { transaction: AdminCreditTransaction | null };
    },
    onSuccess: (_, { userId }) => {
      // 유저 목록과 그 사용자의 크레딧 내역을 다시 받는다.
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
      queryClient.invalidateQueries({
        queryKey: adminCreditTransactionsQueryKey(userId),
      });
    },
  });
};
