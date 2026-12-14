"use client";

import { User as UserIcon } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InfiniteImageGallery } from "@/components/gallery/InfiniteImageGallery";
import { PublicUser, User } from "@/types/user.interfaces";
import type { InfiniteData } from "@tanstack/react-query";
import type { GetUserImagesResponse } from "@/types/image.interfaces";

interface UserGeneratedImagesProps {
  userInfo: User | PublicUser;
  isOwnProfile: boolean;
  userImagesData: InfiniteData<GetUserImagesResponse> | undefined;
  imagesLoading: boolean;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

export function UserGeneratedImages({
  userInfo,
  isOwnProfile,
  userImagesData,
  imagesLoading,
  scrollContainerRef,
}: UserGeneratedImagesProps) {
  const t = useTranslations("profile.images");
  return (
    <div className="w-full">
      <div className="mb-4 self-start w-full">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          {t("title")}
        </h2>
        <p className="text-muted-foreground ">
          {t("total", { count: userImagesData?.pages[0]?.totalCount || 0 })}
        </p>
      </div>

      {!imagesLoading &&
      userImagesData &&
      userImagesData.pages[0]?.images.length === 0 ? (
        <div className="w-full flex-shrink-0">
          <Card variant="raised" className="text-center backdrop-blur-sm">
            <div className="p-12">
              <UserIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground mb-4">
                {isOwnProfile
                  ? t("emptyOwn")
                  : t("emptyOther", { nickname: userInfo.nickname })}
              </p>
              {isOwnProfile && (
                <Button asChild>
                  <Link href="/generate">{t("generate")}</Link>
                </Button>
              )}
            </div>
          </Card>
        </div>
      ) : (
        <InfiniteImageGallery
          userId={userInfo?.id}
          scrollElementRef={scrollContainerRef}
        />
      )}
    </div>
  );
}
