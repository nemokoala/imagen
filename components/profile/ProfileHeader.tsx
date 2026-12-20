"use client";

import { LogOut, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlainButton } from "@/components/ui/plain-button";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { User, PublicUser } from "@/types/user.interfaces";
import { useLogoutMutation } from "@/queries/auth/mutations";
import { useUserStore } from "@/stores/userStore";
import { AttendanceChip } from "@/components/attendance/AttendanceChip";
import { getPathname, Link } from "@/i18n/navigation";
import { useFormatter, useLocale, useTranslations } from "next-intl";

interface ProfileHeaderProps {
  userInfo: User | PublicUser;
  isOwnProfile: boolean;
  userImagesCount: number;
  userCommentsCount: number;
  setIsEditOpen: (open: boolean) => void;
  /** 크레딧 숫자를 누르면 크레딧 내역 탭을 연다(본인 프로필). */
  onShowCredits: () => void;
}

export function ProfileHeader({
  userInfo,
  isOwnProfile,
  userImagesCount,
  userCommentsCount,
  setIsEditOpen,
  onShowCredits,
}: ProfileHeaderProps) {
  const t = useTranslations("profile.header");
  const format = useFormatter();
  const locale = useLocale();
  const logout = useUserStore((state) => state.logout);
  const logoutMutation = useLogoutMutation(
    () => {
      logout();
      toast.success(t("logoutSuccess"));
      // 사용자별로 캐시한 쿼리가 남지 않게 새로 불러온다
      window.location.href = getPathname({ href: "/", locale });
    },
    (error) => {
      toast.error(t("logoutError"));
      console.error("로그아웃 에러:", error);
    },
  );

  return (
    <Card variant="flush" className="relative w-full overflow-hidden mb-10">
      <div className="relative flex flex-col md:flex-row items-center md:items-end gap-6 px-8 py-8">
        {/* Avatar Section */}
        <div className="relative group my-auto">
          <div className="relative rounded-full ring-1 ring-border ring-offset-4 ring-offset-card">
            <ProfileAvatar
              profileImageUrl={userInfo.profileImageUrl || ""}
              nickname={userInfo.nickname || ""}
              size="large"
            />
          </div>
        </div>

        {/* User Info & Stats */}
        <div className="flex-1 flex flex-col items-center md:items-start text-center md:text-left space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
                {userInfo.nickname}
              </h1>
              {"role" in userInfo && userInfo.role === "admin" && (
                <Link href="/admin">
                  <div className="px-2 py-0.5 text-micro font-bold bg-primary-soft text-primary-soft-foreground rounded-full uppercase tracking-widest">
                    {t("admin")}
                  </div>
                </Link>
              )}
            </div>
            <p className="text-sm text-muted-foreground font-medium">
              {isOwnProfile ? (userInfo as User).email : t("creatorTagline")}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 md:justify-start">
            <div className="flex flex-col items-center md:items-start">
              <p className="text-xl font-extrabold text-foreground">
                {userImagesCount}
              </p>
              <p className="text-micro text-muted-foreground font-bold uppercase tracking-wider">
                {t("statImages")}
              </p>
            </div>
            <div className="h-8 w-px bg-border/50" />
            <div className="flex flex-col items-center md:items-start">
              <p className="text-xl font-extrabold text-foreground">
                {userCommentsCount}
              </p>
              <p className="text-micro text-muted-foreground font-bold uppercase tracking-wider">
                {t("statComments")}
              </p>
            </div>
            {isOwnProfile && "credits" in userInfo && (
              <>
                <div className="h-8 w-px bg-border/50" />
                <div className="flex items-center gap-3">
                  <PlainButton
                    onClick={onShowCredits}
                    title={t("viewCredits")}
                    className="flex flex-col items-center rounded-md md:items-start"
                  >
                    <span className="text-xl font-extrabold text-foreground">
                      {format.number((userInfo as User).credits)}
                    </span>
                    <span className="text-micro text-muted-foreground font-bold uppercase tracking-wider">
                      {t("statCredits")}
                    </span>
                  </PlainButton>
                  <AttendanceChip />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        {isOwnProfile && (
          <div className="flex items-center gap-2 pt-4 md:pt-0">
            <Button
              variant="outline"
              onClick={() => setIsEditOpen(true)}
              className="flex items-center gap-2"
            >
              <Pencil className="w-4 h-4" />
              {t("editProfile")}
            </Button>
            <Button
              variant="danger-ghost"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              {logoutMutation.isPending ? t("loggingOut") : t("logout")}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
