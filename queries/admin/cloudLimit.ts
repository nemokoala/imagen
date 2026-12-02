import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type { CloudLimitStatus } from "@/types/cloudLimit.interfaces";

export const cloudLimitQueryKey = ["admin", "cloudLimit"] as const;

/** 관리자 화면을 열어 둔 동안 오늘 사용량이 따라오도록 30초마다 다시 받는다. */
export const useCloudLimitQuery = () =>
  useQuery<CloudLimitStatus>({
    queryKey: cloudLimitQueryKey,
    queryFn: async (): Promise<CloudLimitStatus> =>
      (await FetchUtil.get("/api/admin/cloud-limit")) as CloudLimitStatus,
    refetchInterval: 30_000,
  });

export const useUpdateCloudLimitMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (dailyLimit: number | null): Promise<CloudLimitStatus> =>
      (await FetchUtil.patch("/api/admin/cloud-limit", {
        dailyLimit,
      })) as CloudLimitStatus,
    onSuccess: (status) => {
      queryClient.setQueryData(cloudLimitQueryKey, status);
    },
  });
};
