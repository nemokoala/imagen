import {
  keepPreviousData,
  useInfiniteQuery,
  useQuery,
} from "@tanstack/react-query";
import { FetchUtil } from "@/lib/Fetch.util";
import type {
  NotificationFilter,
  NotificationsResponse,
} from "@/types/notification.interfaces";

/** 팝업과 알림 탭을 함께 새로 받게 하는 앞부분. 읽음·삭제 뒤에는 이것으로 무효화한다. */
export const notificationsQueryKey = ["notifications"] as const;
export const recentNotificationsQueryKey = [
  ...notificationsQueryKey,
  "recent",
] as const;

/** 프로필 알림 탭의 목록(필터별). 이어 받는 목록이라 팝업과 데이터 모양이 다르다. */
export const notificationListQueryKey = [
  ...notificationsQueryKey,
  "list",
] as const;

const RECENT_NOTIFICATION_LIMIT = 20;

/** 헤더 팝업. 1분마다 새로 받으므로 최근 것만 읽는다. 전체는 프로필 알림 탭에서 본다. */
export const useGetNotificationsQuery = () => {
  return useQuery({
    queryKey: recentNotificationsQueryKey,
    queryFn: async (): Promise<NotificationsResponse> => {
      const response = await FetchUtil.get(
        `/api/notifications?limit=${RECENT_NOTIFICATION_LIMIT}`,
      );
      return response as NotificationsResponse;
    },
    refetchInterval: 60000, // 60초마다 폴링
  });
};

/** 프로필 알림 탭. 내 알림을 최신순으로 이어 받는다. */
export const useNotificationsInfiniteQuery = (
  filter: NotificationFilter,
  limit = 20,
) =>
  useInfiniteQuery({
    queryKey: [...notificationListQueryKey, filter, limit],
    queryFn: async ({ pageParam }): Promise<NotificationsResponse> =>
      (await FetchUtil.get(
        `/api/notifications?limit=${limit}&filter=${filter}${
          pageParam === null ? "" : `&cursor=${pageParam}`
        }`,
      )) as NotificationsResponse,
    initialPageParam: null as number | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    // 필터를 바꾸는 동안 이전 결과를 남겨 둔다. 비우면 목록이 스켈레톤으로 바뀌었다가 돌아와 화면이 들썩인다.
    placeholderData: keepPreviousData,
    // 탭을 열 때마다 새로 받는다. 팝업에서 방금 읽은 알림이 캐시 때문에 안 읽음으로 남지 않게 한다.
    staleTime: 0,
    // 보고 있지 않은 필터의 목록은 버린다. 남겨 두면 "모두 읽음"이나 삭제 뒤 필터를 바꿀 때 옛 목록이 잠깐 보인다.
    gcTime: 0,
  });
