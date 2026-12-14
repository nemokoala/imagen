"use client";

import { useGetNotificationsQuery } from "@/queries/notification/queries";
import {
  useMarkAllAsReadMutation,
  useMarkAsReadMutation,
} from "@/queries/notification/mutations";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import {
  Bell,
  BellPlus,
  CalendarCheck2,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNotification } from "@/providers/NotificationProvider";
import { toast } from "sonner";

export function NotificationPopover() {
  const t = useTranslations("notification");
  const dateLocale = useDateFnsLocale();
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data } = useGetNotificationsQuery();
  const { mutate: markAllAsRead } = useMarkAllAsReadMutation();
  const { mutate: markAsRead } = useMarkAsReadMutation();
  const { requestPermission, checkPermission, notificationContent } =
    useNotification();

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  const handleRequestPermission = async () => {
    try {
      const permission = checkPermission();
      if (permission === "default") {
        try {
          const newPermission = await requestPermission();
          if (newPermission === "granted") {
            toast.success(t("permission.enabled"));
          } else if (newPermission === "denied") {
            toast.error(t("permission.denied"));
          }
          // 권한 창을 그냥 닫으면(default) 거부가 아니므로 아무것도 띄우지 않는다.
        } catch {
          toast.error(t("permission.requestError"));
        }
        return;
      }

      // 토큰은 로그인 상태에서 Provider가 이미 등록해 두었다.
      if (permission === "granted") {
        toast.success(t("permission.alreadyEnabled"));
        return;
      }

      if (permission === "denied") {
        toast.error(t("permission.enableInSettings"));
        return;
      }
      // 서비스 워커·보안 컨텍스트가 없는 브라우저(http 주소, 홈 화면에 추가하지 않은 iOS Safari 등)
      toast.error(t("permission.unsupported"));
      return;
    } catch {
      toast.error(t("permission.checkError"));
      return;
    }
  };

  // fcm 알림 수신 시 알림 목록 갱신
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }, [notificationContent, queryClient]);

  // 알림 목록 갱신
  useEffect(() => {
    if (open) {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  }, [open, queryClient]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full text-muted-foreground hover:text-foreground"
        >
          <Bell className="h-[18px] w-[18px]" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-micro font-semibold leading-none text-primary-foreground">
              {unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 mt-2 mr-5 md:mr-12">
        <div className="flex items-center justify-between px-4 py-2 border-b">
          <h4 className="font-semibold text-sm">{t("popover.title")}</h4>
          <div className="flex items-center gap-1">
            {/* 페이지가 뜰 때 권한을 묻지 않으므로, 알림이 없는 새 사용자도 직접 켤 수 있게 늘 보인다. */}
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-muted-foreground hover:text-foreground"
              title={t("popover.webPushTitle")}
              aria-label={t("popover.enableWebPush")}
              onClick={handleRequestPermission}
            >
              <BellPlus className="h-3.5 w-3.5" />
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs h-auto py-1 px-2"
                onClick={() => markAllAsRead()}
              >
                {t("popover.markAllRead")}
              </Button>
            )}
          </div>
        </div>
        <ScrollArea className="h-[300px]">
          {notifications.length === 0 ? (
            <div className="p-4 h-[300px] text-center text-sm text-muted-foreground flex flex-col items-center justify-center gap-2">
              <Bell className="h-8 w-8 opacity-20" />
              <p>{t("popover.empty")}</p>
            </div>
          ) : (
            <div className="flex flex-col">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`relative group border-b last:border-0 transition-all flex items-center hover:bg-accent/80 ${
                    !notification.isRead ? "bg-accent/10" : "opacity-60 "
                  }`}
                >
                  <Link
                    href={
                      notification.image
                        ? `/image/${notification.image.id}`
                        : "/generate"
                    }
                    className="flex-1 flex items-start gap-3 p-3 transition-colors min-w-0"
                    onClick={() => {
                      if (!notification.isRead) {
                        markAsRead(notification.id);
                      }
                      setOpen(false);
                    }}
                  >
                    <div className="relative h-8 w-8 flex-shrink-0 mr-1">
                      {notification.actor ? (
                        <ProfileAvatar
                          nickname={notification.actor.nickname}
                          profileImageUrl={notification.actor.profileImageUrl}
                          size="small"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                          {notification.type === "GENERATION_FAILED" ? (
                            <XCircle className="h-4 w-4 text-destructive" />
                          ) : notification.type === "ATTENDANCE" ? (
                            <CalendarCheck2 className="h-4 w-4 text-primary" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4 text-success" />
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 space-y-1 min-w-0">
                      <p className="text-sm line-clamp-2 leading-snug">
                        {notification.actor ? (
                          <span className="text-foreground">
                            <span className="font-semibold">
                              {notification.message.split("님")[0]}
                            </span>
                            님이{" "}
                            {notification.message
                              .split("님")
                              .slice(1)
                              .join("님")}
                          </span>
                        ) : (
                          <span className="text-foreground">
                            {notification.message}
                          </span>
                        )}
                      </p>
                      <span className="text-xs text-muted-foreground block">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                          locale: dateLocale,
                        })}
                      </span>
                    </div>
                    {notification.image && (
                      <div className="relative h-10 w-10 flex-shrink-0 rounded-md overflow-hidden bg-secondary">
                        <Image
                          src={notification.image.imageUrl}
                          alt="Target image"
                          fill
                          className="object-cover"
                        />
                      </div>
                    )}
                  </Link>
                  {/* <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 mr-2 flex-shrink-0 text-muted-foreground hover:text-destructive bg-background/50 hover:bg-background"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteNotification(notification.id);
                    }}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button> */}
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
