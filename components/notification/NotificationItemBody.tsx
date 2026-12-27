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
}: {
  notification: Notification;
}) {
  const dateLocale = useDateFnsLocale();
  const { name, rest } = notification.actor
    ? splitActorMessage(notification.message)
    : { name: null, rest: notification.message };

  return (
    <>
      <div className="relative mr-1 h-8 w-8 shrink-0">
        <NotificationIcon notification={notification} />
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
