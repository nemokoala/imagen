"use client";

import { LogOut, Pencil } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { User, PublicUser } from "@/types/user.interfaces";
import { useLogoutMutation } from "@/queries/auth/mutations";
import { useUserStore } from "@/stores/userStore";
import { AttendanceChip } from "@/components/attendance/AttendanceChip";
import Link from "next/link";

interface ProfileHeaderProps {
  userInfo: User | PublicUser;
  isOwnProfile: boolean;
  userImagesCount: number;
  userCommentsCount: number;
  setIsEditOpen: (open: boolean) => void;
}

export function ProfileHeader({
  userInfo,
  isOwnProfile,
  userImagesCount,
  userCommentsCount,
  setIsEditOpen,
}: ProfileHeaderProps) {
  const logout = useUserStore((state) => state.logout);
  const logoutMutation = useLogoutMutation(
    () => {
      logout();
      toast.success("로그아웃이 완료되었습니다.");
      // 사용자별로 캐시한 쿼리가 남지 않게 새로 불러온다
      window.location.href = "/";
    },
    (error) => {
      toast.error("로그아웃 중 오류가 발생했습니다.");
      console.error("로그아웃 에러:", error);
    },
  );

  return (
    <Card className="relative w-full overflow-hidden mb-10 border border-border bg-card shadow-none py-0">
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
                  <div className="px-2 py-0.5 text-[10px] font-bold bg-primary-soft text-primary-soft-foreground rounded-full uppercase tracking-widest">
                    Admin
                  </div>
                </Link>
              )}
            </div>
            <p className="text-sm text-muted-foreground font-medium">
              {isOwnProfile
                ? (userInfo as User).email
                : "AI 이미지 생성 크리에이터"}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 md:justify-start">
            <div className="flex flex-col items-center md:items-start">
              <p className="text-xl font-extrabold text-foreground">
                {userImagesCount}
              </p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                Images
              </p>
            </div>
            <div className="h-8 w-px bg-border/50" />
            <div className="flex flex-col items-center md:items-start">
              <p className="text-xl font-extrabold text-foreground">
                {userCommentsCount}
              </p>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                Comments
              </p>
            </div>
            {isOwnProfile && "credits" in userInfo && (
              <>
                <div className="h-8 w-px bg-border/50" />
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center md:items-start">
                    <p className="text-xl font-extrabold text-foreground">
                      {(userInfo as User).credits.toLocaleString()}
                    </p>
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">
                      Credits
                    </p>
                  </div>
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
              프로필 수정
            </Button>
            <Button
              variant="ghost"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="flex items-center gap-2 text-muted-foreground hover:text-destructive"
            >
              <LogOut className="w-4 h-4" />
              {logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
