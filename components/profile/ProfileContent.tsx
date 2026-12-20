"use client";

import { useRef, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { useGetUserInfo, useGetPublicUserById } from "@/queries/auth/queries";
import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetUserImagesInfiniteQuery } from "@/queries/image/queries";
import { ProfileEditDialog } from "./ProfileEditDialog";
import { UserCommentList } from "./UserCommentList";
import { useGetUserCommentsInfiniteQuery } from "@/queries/user/queries";
import { ProfileHeader } from "./ProfileHeader";
import { UserGeneratedImages } from "./UserGeneratedImages";
import { UserImageJobHistory } from "./UserImageJobHistory";
import { UserCreditHistory } from "./UserCreditHistory";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";
import { WIDE_CONTAINER, WIDE_PAGE_GUTTER } from "@/constants/layout.constants";

const OWN_ONLY_TABS = ["jobs", "credits"];

interface ProfileContentProps {
  targetUserId?: number | null;
}

export function ProfileContent({ targetUserId }: ProfileContentProps) {
  const t = useTranslations("profile");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { user: storeUser, isLoading: storeLoading } = useUserStore();
  const { getParam, setParam } = useUrlParams();
  const handleTabChange = (value: string) => {
    setParam("tab", value);
  };

  // 본인 프로필인지 확인
  const isOwnProfile = !targetUserId || targetUserId === storeUser?.id;
  // 생성 요청·크레딧 탭은 본인에게만 있으므로, 남의 프로필에서는 이미지 탭으로 돌린다.
  const requestedTab = getParam("tab") || "images";
  const activeTab =
    OWN_ONLY_TABS.includes(requestedTab) && !isOwnProfile
      ? "images"
      : requestedTab;

  // 본인 프로필이면 useGetUserInfo 사용, 다른 사용자면 useGetPublicUserById 사용
  const { data: ownUserInfo, isLoading: ownUserInfoLoading } = useGetUserInfo({
    enabled: isOwnProfile && !!storeUser,
  });
  const { data: otherUserInfo, isLoading: otherUserInfoLoading } =
    useGetPublicUserById(isOwnProfile ? null : targetUserId);

  // 표시할 사용자 정보 결정
  const userInfo = isOwnProfile ? ownUserInfo : otherUserInfo;
  const userInfoLoading = isOwnProfile
    ? ownUserInfoLoading
    : otherUserInfoLoading;

  const { data: userImagesData, isLoading: imagesLoading } =
    useGetUserImagesInfiniteQuery(userInfo?.id || 0, 20);

  // 댓글 쿼리 (탭이 'comments'일 때만 fetching)
  const { data: userCommentsData, isError: commentsError } =
    useGetUserCommentsInfiniteQuery(userInfo?.id || 0, 10);

  if ((isOwnProfile && storeLoading) || userInfoLoading) {
    return (
      <Layout.Content className={cn("flex items-center", WIDE_PAGE_GUTTER)}>
        <div
          className={cn(
            WIDE_CONTAINER,
            "flex flex-col items-center pt-6 md:pt-8",
          )}
        >
          <Card
            variant="subtle"
            className="relative w-full overflow-hidden mb-12"
          >
            <div className="h-32 bg-muted/10" />
            <div className="relative flex flex-col md:flex-row items-center md:items-end gap-6 px-8 pb-8 pt-16">
              <div className="p-1 rounded-full bg-background shadow-xl scale-110">
                <Skeleton className="w-24 h-24 rounded-full" />
              </div>
              <div className="flex-1 flex flex-col items-center md:items-start space-y-4">
                <div className="space-y-2">
                  <Skeleton className="w-48 h-10" />
                  <Skeleton className="w-32 h-4" />
                </div>
                <div className="flex gap-6">
                  <Skeleton className="w-16 h-12" />
                  <Skeleton className="w-16 h-12" />
                  <Skeleton className="w-16 h-12" />
                </div>
              </div>
              <Skeleton className="w-40 h-14 rounded-full" />
            </div>
          </Card>
        </div>
      </Layout.Content>
    );
  }

  // 본인 프로필일 때만 storeUser 체크
  if (isOwnProfile && !storeUser) {
    return null;
  }

  if (!userInfo) {
    return (
      <Layout.Content className="flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <p className="text-muted-foreground">{t("notFound.message")}</p>
          <Button asChild variant="outline">
            <Link href="/">{t("notFound.home")}</Link>
          </Button>
        </div>
      </Layout.Content>
    );
  }

  return (
    <Layout.Content
      ref={scrollContainerRef}
      className={cn("h-[calc(100dvh-60px)] items-center", WIDE_PAGE_GUTTER)}
    >
      <div
        className={cn(
          WIDE_CONTAINER,
          "z-10 flex flex-col items-center pt-6 md:pt-8",
        )}
      >
        {/* 프로필 헤더 */}
        <ProfileHeader
          userInfo={userInfo}
          isOwnProfile={isOwnProfile}
          userImagesCount={userImagesData?.pages[0]?.totalCount || 0}
          userCommentsCount={userCommentsData?.pages[0]?.totalCount || 0}
          setIsEditOpen={setIsEditOpen}
          onShowCredits={() => handleTabChange("credits")}
        />

        {/* 상단 카드와 모든 탭을 같은 폭으로 둔다. 탭마다 폭이 다르면 탭을 바꿀 때
            가장자리가 들쭉날쭉해 보인다. 댓글·생성 요청은 한 줄 목록이라 넓어도 읽기 괜찮다. */}
        <Tabs
          value={activeTab}
          onValueChange={handleTabChange}
          className="w-full flex flex-col items-center"
        >
          <TabsList className="mb-8 w-full max-w-md">
            <TabsTrigger value="images">{t("tabs.images")}</TabsTrigger>
            <TabsTrigger value="comments">{t("tabs.comments")}</TabsTrigger>
            {isOwnProfile && (
              <TabsTrigger value="jobs">{t("tabs.jobs")}</TabsTrigger>
            )}
            {isOwnProfile && (
              <TabsTrigger value="credits">{t("tabs.credits")}</TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="images" className="w-full mb-8">
            <UserGeneratedImages
              userInfo={userInfo}
              isOwnProfile={isOwnProfile}
              userImagesData={userImagesData}
              imagesLoading={imagesLoading}
              scrollContainerRef={scrollContainerRef}
            />
          </TabsContent>

          <TabsContent value="comments" className="w-full mb-8">
            {/* 생성한 이미지 탭과 같은 머리말 모양 */}
            <div className="mb-4 w-full">
              <h2 className="mb-2 text-2xl font-bold text-foreground">
                {isOwnProfile
                  ? t("comments.titleOwn")
                  : t("comments.titleOther", { nickname: userInfo.nickname })}
              </h2>
              <p className="text-muted-foreground">
                {userCommentsData?.pages[0]?.totalCount != null
                  ? t("comments.total", {
                      count: userCommentsData.pages[0].totalCount,
                    })
                  : commentsError
                    ? null
                    : t("comments.loading")}
              </p>
            </div>
            <UserCommentList
              userId={userInfo.id}
              nickname={userInfo.nickname}
              isOwnProfile={isOwnProfile}
            />
          </TabsContent>

          {isOwnProfile && (
            <TabsContent value="jobs" className="w-full mb-8">
              <UserImageJobHistory />
            </TabsContent>
          )}

          {isOwnProfile && (
            <TabsContent value="credits" className="w-full mb-8">
              <UserCreditHistory />
            </TabsContent>
          )}
        </Tabs>
      </div>
      {ownUserInfo && isOwnProfile && (
        <ProfileEditDialog
          user={ownUserInfo}
          open={isEditOpen}
          onOpenChange={setIsEditOpen}
        />
      )}
    </Layout.Content>
  );
}
