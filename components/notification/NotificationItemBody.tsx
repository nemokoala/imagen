"use client";

import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { CalendarCheck2, CheckCircle2, XCircle } from "lucide-react";
import { ProfileAvatar } from "@/components/auth/ProfileAvatar";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { splitActorMessage } from "@/lib/user/withdrawn";
import type { Notification } from "@/types/notification.interfaces";

/** 알림을 눌렀을 때 갈 곳 */
export function notificationHref(notification: Notification): string {
  return notification.image ? `/image/${notification.image.id}` : "/generate";
}

function NotificationIcon({ notification }: { notification: Notification }) {
  if (notification.actor) {
    return (
      <ProfileAvatar
        nickname={notification.actor.nickname}
        profileImageUrl={notification.actor.profileImageUrl}
        size="small"
      />
    );
  }
  return (
    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
      {notification.type === "GENERATION_FAILED" ? (
        <XCircle className="h-4 w-4 text-destructive" />
      ) : notification.type === "ATTENDANCE" ? (
        <CalendarCheck2 className="h-4 w-4 text-primary" />
      ) : (
        <CheckCircle2 className="h-4 w-4 text-success" />
      )}
    </div>
  );
}

/** 알림 한 줄의 내용. 헤더 팝업과 프로필 알림 탭이 함께 쓰고, 링크와 배경은 각자 정한다. */
export function NotificationItemBody({
  notification,
  unreadLabel,
}: {
  notification: Notification;
  /** 넘기면 안 읽은 알림의 아이콘 모서리에 점을 찍고, 이 문구를 스크린 리더에 읽어 준다. */
  unreadLabel?: string;
}) {
  const dateLocale = useDateFnsLocale();
  const { name, rest } = notification.actor
    ? splitActorMessage(notification.message)
    : { name: null, rest: notification.message };

  return (
    <>
      <div className="relative mr-1 h-8 w-8 shrink-0">
        <NotificationIcon notification={notification} />
        {/* 점 자리를 따로 두면 읽은 줄의 왼쪽이 비어 보여서 아이콘에 겹친다. */}
        {unreadLabel && !notification.isRead && (
          <span className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full bg-primary ring-2 ring-card">
            <span className="sr-only">{unreadLabel}</span>
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-2 text-sm leading-snug text-foreground">
          {name && <span className="font-semibold">{name}</span>}
          {rest}
        </p>
        <span className="block text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(notification.createdAt), {
            addSuffix: true,
            locale: dateLocale,
          })}
        </span>
      </div>
      {notification.image && (
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-secondary">
          <Image
            src={notification.image.imageUrl}
            alt=""
            fill
            sizes="40px"
            className="object-cover"
          />
        </div>
      )}
    </>
  );
}
