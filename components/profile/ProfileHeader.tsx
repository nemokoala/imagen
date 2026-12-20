"use client";

import { LogOut, Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlainButton } from "@/components/ui/plain-button";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { User, PublicUser } from "@/types/user.interfaces";
import { AttendanceChip } from "@/components/attendance/AttendanceChip";
import { useProfileLogout } from "./useProfileLogout";
import { Link } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";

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
  const {
    logout,
    isPending: isLoggingOut,
    label: logoutLabel,
  } = useProfileLogout();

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
            {/* 넓은 화면(lg 이상)은 왼쪽 메뉴 아래에 로그아웃이 있다(ProfileNav).
                그보다 좁으면 메뉴가 넘치면 가로로 스크롤하는 줄이라 끝에 두면 숨으므로 여기 둔다. */}
            <Button
              variant="danger-ghost"
              onClick={logout}
              disabled={isLoggingOut}
              className="flex items-center gap-2 lg:hidden"
            >
              <LogOut className="w-4 h-4" />
              {logoutLabel}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
