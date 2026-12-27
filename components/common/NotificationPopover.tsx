"use client";

import {
  notificationsQueryKey,
  recentNotificationsQueryKey,
  useGetNotificationsQuery,
} from "@/queries/notification/queries";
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
import { Bell, BellPlus } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  NotificationItemBody,
  notificationHref,
} from "@/components/notification/NotificationItemBody";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNotification } from "@/providers/NotificationProvider";
import { toast } from "sonner";

export function NotificationPopover() {
  const t = useTranslations("notification");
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
    queryClient.invalidateQueries({ queryKey: notificationsQueryKey });
  }, [notificationContent, queryClient]);

  // 알림 목록 갱신
  useEffect(() => {
    if (open) {
      queryClient.invalidateQueries({ queryKey: recentNotificationsQueryKey });
    }
  }, [open, queryClient]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="muted" size="icon" shape="round" className="relative">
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
              variant="muted"
              size="icon-xs"
              title={t("popover.webPushTitle")}
              aria-label={t("popover.enableWebPush")}
              onClick={handleRequestPermission}
            >
              <BellPlus className="h-3.5 w-3.5" />
            </Button>
            {unreadCount > 0 && (
              <Button
                variant="ghost"
                size="xs"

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
                    href={notificationHref(notification)}
                    className="flex-1 flex items-start gap-3 p-3 transition-colors min-w-0"
                    onClick={() => {
                      if (!notification.isRead) {
                        markAsRead(notification.id);
                      }
                      setOpen(false);
                    }}
                  >
                    <NotificationItemBody notification={notification} />
                  </Link>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
        <div className="border-t p-1">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link
              href="/profile?tab=notifications"
              onClick={() => setOpen(false)}
            >
              {t("popover.viewAll")}
            </Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
