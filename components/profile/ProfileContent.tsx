"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { useGetUserInfo, useGetPublicUserById } from "@/queries/auth/queries";
import { Layout } from "@/components/layout/Layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { useGetUserImagesInfiniteQuery } from "@/queries/image/queries";
import { ProfileEditDialog } from "./ProfileEditDialog";
import { UserCommentList } from "./UserCommentList";
import { useGetUserCommentsInfiniteQuery } from "@/queries/user/queries";
import { ProfileBackLink } from "./ProfileBackLink";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileMenuList } from "./ProfileMenuList";
import { ProfileNav } from "./ProfileNav";
import { ProfileSettings } from "./ProfileSettings";
import { UserGeneratedImages } from "./UserGeneratedImages";
import { UserImageJobHistory } from "./UserImageJobHistory";
import { UserCreditHistory } from "./UserCreditHistory";
import { UserNotifications } from "./UserNotifications";
import {
  findProfileSection,
  resolveProfileSection,
  visibleProfileSections,
} from "./profileSections";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useUrlParams } from "@/hooks/use-url-params";
import { cn } from "@/lib/utils";
import {
  PROFILE_CONTAINER,
  WIDE_PAGE_GUTTER,
} from "@/constants/layout.constants";

/**
 * 메뉴를 내용 옆에 두는 폭. ProfileNav의 lg 중단점(64rem)과 단위까지 같게 둔다.
 * px로 쓰면 브라우저 글자 크기를 키웠을 때 둘이 어긋나, 여러 항목이 가로 한 줄로 그려지는 폭이 생긴다.
 */
const SIDE_NAV_QUERY = "(min-width: 64rem)";

interface ProfileContentProps {
  targetUserId?: number | null;
}

export function ProfileContent({ targetUserId }: ProfileContentProps) {
  const t = useTranslations("profile");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { user: storeUser, isLoading: storeLoading } = useUserStore();
  const { getParam, setParam } = useUrlParams();

  // 본인 프로필인지 확인
  const isOwnProfile = !targetUserId || targetUserId === storeUser?.id;
  // 알림·생성 요청·크레딧·설정은 본인에게만 있으므로, 남의 프로필에서는 이미지로 돌린다.
  const sections = visibleProfileSections(isOwnProfile);
  const activeSection = resolveProfileSection(getParam("tab"), isOwnProfile);

  // 본인 프로필의 좁은 화면은 메뉴 목록과 항목을 한 화면씩 보여 준다. 넓은 화면과 남의 프로필은 메뉴와 내용이 함께 있다.
  const pathname = usePathname();
  const router = useRouter();
  const sectionRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const isWide = useMediaQuery(SIDE_NAV_QUERY);
  const isStacked = isOwnProfile && !isWide;
  const openedSection = findProfileSection(getParam("tab"), isOwnProfile);
  const showMenuOnly = isStacked && openedSection === null;
  const showSectionOnly = isStacked && openedSection !== null;

  // 한 화면씩 바꿀 때는 스크롤 영역이 그대로라 앞 화면에서 내린 만큼 내려가 있다. 맨 위에서 시작한다.
  // 누른 링크가 사라져 포커스를 잃으므로, 열 때는 새 내용으로, 메뉴로 돌아올 때는 보고 있던 항목으로 옮긴다.
  const previousOpenedRef = useRef(openedSection);
  useLayoutEffect(() => {
    const previous = previousOpenedRef.current;
    if (previous === openedSection) return;
    previousOpenedRef.current = openedSection;
    if (!isStacked) return;
    scrollContainerRef.current?.scrollTo({ top: 0 });
    if (openedSection !== null) {
      sectionRef.current?.focus({ preventScroll: true });
    } else {
      menuRef.current
        ?.querySelector<HTMLElement>(`[data-section="${previous}"]`)
        ?.focus();
    }
  }, [openedSection, isStacked]);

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
            PROFILE_CONTAINER,
            "flex flex-col items-center pt-6 md:pt-8",
          )}
        >
          {/* 좁은 화면에서 항목을 바로 열면 카드 없이 그 항목만 나온다. 카드를 그려 두면 떴다가 사라진다. */}
          {isOwnProfile && openedSection !== null && (
            <div className="w-full space-y-3 lg:hidden">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-5 w-64" />
            </div>
          )}
          <Card
            variant="subtle"
            className={cn(
              "relative w-full overflow-hidden mb-12",
              isOwnProfile && openedSection !== null && "max-lg:hidden",
            )}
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
          PROFILE_CONTAINER,
          "z-10 flex flex-col items-center pt-6 md:pt-8",
        )}
      >
        {/* 프로필 헤더. 좁은 화면에서 항목을 열면 내용이 카드 아래로 밀리지 않게 뺀다. */}
        {!showSectionOnly && (
          <ProfileHeader
            userInfo={userInfo}
            isOwnProfile={isOwnProfile}
            userImagesCount={userImagesData?.pages[0]?.totalCount || 0}
            userCommentsCount={userCommentsData?.pages[0]?.totalCount || 0}
            setIsEditOpen={setIsEditOpen}
            onShowCredits={() => {
              // 메뉴 목록에서 여는 것이므로 메뉴 항목처럼 뒤로 가기 기록을 남긴다.
              if (isStacked) {
                router.push(`${pathname}?tab=credits`, { scroll: false });
              } else {
                setParam("tab", "credits");
              }
            }}
          />
        )}

        {showMenuOnly && (
          <ProfileMenuList
            ref={menuRef}
            sections={sections}
            counts={{
              images: userImagesData?.pages[0]?.totalCount,
              comments: userCommentsData?.pages[0]?.totalCount,
              credits: ownUserInfo?.credits,
            }}
          />
        )}

        {/* 왼쪽 메뉴로 오른쪽 내용을 바꾼다. 스크롤은 바깥 Layout.Content 하나로 두고 메뉴만 따라 내려오게 한다.
            이미지 목록의 무한 스크롤이 그 스크롤 영역(scrollContainerRef)을 지켜보기 때문이다.
            내용 폭은 항목마다 같게 둔다. 다르면 항목을 바꿀 때 가장자리가 들쭉날쭉해 보인다.
            메뉴 목록만 보일 때는 숨기지 않고 그리지 않는다. 갤러리는 숨겨진 채 그려지면 폭을 0으로 재고,
            보이게 해도 다시 재지 않아 빈 채로 남는다. */}
        {!showMenuOnly && (
          <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
            {!isStacked && (
              <ProfileNav
                sections={sections}
                activeSection={activeSection}
                showLogout={isOwnProfile}
              />
            )}

            <section
              ref={sectionRef}
              tabIndex={-1}
              aria-label={t(`nav.${activeSection}`)}
              className="mb-8 min-w-0 flex-1 outline-none"
            >
              {showSectionOnly && <ProfileBackLink />}

              {activeSection === "images" && (
                <UserGeneratedImages
                  userInfo={userInfo}
                  isOwnProfile={isOwnProfile}
                  userImagesData={userImagesData}
                  imagesLoading={imagesLoading}
                  scrollContainerRef={scrollContainerRef}
                />
              )}

              {activeSection === "comments" && (
                <>
                  {/* 생성한 이미지와 같은 머리말 모양 */}
                  <div className="mb-4 w-full">
                    <h2 className="mb-2 text-2xl font-bold text-foreground">
                      {isOwnProfile
                        ? t("comments.titleOwn")
                        : t("comments.titleOther", {
                            nickname: userInfo.nickname,
                          })}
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
                </>
              )}

              {activeSection === "notifications" && <UserNotifications />}
              {activeSection === "jobs" && <UserImageJobHistory />}
              {activeSection === "credits" && <UserCreditHistory />}
              {activeSection === "settings" && <ProfileSettings />}
            </section>
          </div>
        )}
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
