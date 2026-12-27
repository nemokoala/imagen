import {
  type InfiniteData,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type { NotificationsResponse } from "@/types/notification.interfaces";
import { notificationListQueryKey } from "./queries";

export const useMarkAllAsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return FetchUtil.patch("/api/notifications", undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useMarkAsReadMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return FetchUtil.patch(`/api/notifications/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useMarkAsReadByImageIdMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (imageId: number) => {
      return FetchUtil.patch(`/api/notifications/image/${imageId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useDeleteNotificationMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      return FetchUtil.delete(`/api/notifications/${id}`, undefined);
    },
    onSuccess: (_, id) => {
      // 지운 줄을 바로 뺀다. 다시 받을 때까지 두면 또 지울 수 있어 404가 나고, 다시 받기가 실패하면 계속 남는다.
      queryClient.setQueriesData<InfiniteData<NotificationsResponse>>(
        { queryKey: notificationListQueryKey },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              notifications: page.notifications.filter(
                (notification) => notification.id !== id,
              ),
            })),
          },
      );
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

export const useDeleteAllNotificationsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return FetchUtil.delete("/api/notifications", undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};
