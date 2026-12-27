"use client";

import { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import {
  NotificationItemBody,
  notificationHref,
} from "@/components/notification/NotificationItemBody";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useDeleteNotificationMutation,
  useMarkAllAsReadMutation,
  useMarkAsReadMutation,
} from "@/queries/notification/mutations";
import { useNotificationsInfiniteQuery } from "@/queries/notification/queries";
import type {
  Notification,
  NotificationFilter,
} from "@/types/notification.interfaces";
import { ProfileListFooter } from "./ProfileListFooter";

// 필터 이름은 메시지 파일의 profile.notifications.filters.<value>에 둔다.
const FILTERS: NotificationFilter[] = ["all", "unread"];

// 생성 요청·크레딧 탭과 같은 모양: 한 테두리 안에서 구분선으로 나눈다.
const LIST_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

function NotificationRow({
  notification,
  onDeleted,
}: {
  notification: Notification;
  onDeleted: () => void;
}) {
  const t = useTranslations("profile.notifications");
  const { mutate: markAsRead } = useMarkAsReadMutation();
  // mutate의 콜백은 줄이 사라지면 불리지 않으므로 mutateAsync로 기다린다.
  const { mutateAsync: deleteNotification, isPending: isDeleting } =
    useDeleteNotificationMutation();

  const handleDelete = async () => {
    try {
      await deleteNotification(notification.id);
      onDeleted();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t("deleteError"));
    }
  };

  return (
    <li className="flex items-center pr-2 transition-colors hover:bg-accent/60">
      <Link
        href={notificationHref(notification)}
        className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-2 pl-4 outline-none focus-visible:bg-accent/60"
        onClick={() => {
          if (!notification.isRead) markAsRead(notification.id);
        }}
      >
        {/* 읽은 줄도 점 자리를 비워 두어 내용의 왼쪽 끝이 맞는다. */}
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            !notification.isRead && "bg-primary",
          )}
        >
          {!notification.isRead && (
            <span className="sr-only">{t("unreadMark")}</span>
          )}
        </span>
        <NotificationItemBody notification={notification} />
      </Link>
      <Button
        variant="muted"
        size="icon-sm"
        className="shrink-0"
        aria-label={t("delete")}
        title={t("delete")}
        disabled={isDeleting}
        onClick={() => void handleDelete()}
      >
        <Trash2 aria-hidden className="size-4" />
      </Button>
    </li>
  );
}

/** 프로필의 알림 탭. 헤더 팝업은 최근 알림만 보여 주고, 여기서 전체를 보고 지운다. */
export function UserNotifications() {
  const t = useTranslations("profile.notifications");
  const [filter, setFilter] = useState<NotificationFilter>("all");
  const listRef = useRef<HTMLDivElement>(null);
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    isPlaceholderData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useNotificationsInfiniteQuery(filter);
  const { mutate: markAllAsRead, isPending: isMarkingAll } =
    useMarkAllAsReadMutation();

  const unreadCount = data?.pages[0]?.unreadCount;
  const items = data?.pages.flatMap((page) => page.notifications) ?? [];

  return (
    <div className="w-full">
      <div className="mb-4 w-full">
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          {t("title")}
        </h2>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>

      <div className="mb-4 flex min-h-8 w-full flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <SegmentedControl
          size="sm"
          aria-label={t("filterLabel")}
          value={filter}
          onValueChange={setFilter}
        >
          {FILTERS.map((value) => (
            <SegmentedControlItem key={value} value={value}>
              {t(`filters.${value}`)}
              {value === "unread" && unreadCount !== undefined && (
                <span className="tabular-nums opacity-70">{unreadCount}</span>
              )}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
        {!!unreadCount && (
          <LoadingButton
            size="sm"
            variant="ghost"
            loading={isMarkingAll}
            onClick={() =>
              markAllAsRead(undefined, {
                onError: (error) => toast.error(error.message),
              })
            }
          >
            {t("markAllRead")}
          </LoadingButton>
        )}
      </div>

      {/* 줄을 지우면 누른 버튼이 사라져 포커스를 잃으므로 목록으로 옮긴다.
          필터를 바꾸는 동안에는 이전 결과를 흐리게 남겨 둔다(높이가 바뀌지 않게).
          읽음·삭제·푸시마다 다시 받으므로, 다시 받기가 실패해도 받아 둔 목록이 있으면 그대로 보여 준다. */}
      <div
        ref={listRef}
        role="group"
        tabIndex={-1}
        aria-label={t("title")}
        aria-busy={isPlaceholderData}
        className={cn(
          "outline-none transition-opacity",
          isPlaceholderData && "opacity-50",
        )}
      >
        {isLoading ? (
          <ul
            className={LIST_CLASS}
            aria-busy="true"
            aria-label={t("loadingLabel")}
          >
            {[...Array(4)].map((_, i) => (
              <li key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="size-8 shrink-0 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-4 w-full max-w-md" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </li>
            ))}
          </ul>
        ) : isError && !data ? (
          <ErrorState
            message={t("loadError")}
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : items.length === 0 ? (
          <EmptyState
            title={filter === "all" ? t("emptyAll") : t("emptyUnread")}
            description={
              filter === "all" ? t("emptyAllDescription") : undefined
            }
          />
        ) : (
          <>
            <ul className={LIST_CLASS}>
              {items.map((item) => (
                <NotificationRow
                  key={item.id}
                  notification={item}
                  onDeleted={() =>
                    listRef.current?.focus({ preventScroll: true })
                  }
                />
              ))}
            </ul>
            {hasNextPage && !isPlaceholderData && (
              <ProfileListFooter
                fetchNextPage={fetchNextPage}
                isFetching={isFetching}
                isFetchingNextPage={isFetchingNextPage}
                isFetchNextPageError={isFetchNextPageError}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
