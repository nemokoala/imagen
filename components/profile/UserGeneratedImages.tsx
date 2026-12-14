"use client";

import { User as UserIcon } from "lucide-react";
import Link from "next/link";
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
  return (
    <div className="w-full">
      <div className="mb-4 self-start w-full">
        <h2 className="text-2xl font-bold text-foreground mb-2">
          유저가 생성한 이미지
        </h2>
        <p className="text-muted-foreground ">
          총 {userImagesData?.pages[0]?.totalCount || 0}개의 이미지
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
                  ? "아직 생성한 이미지가 없습니다."
                  : `${userInfo.nickname}님이 아직 생성한 이미지가 없습니다.`}
              </p>
              {isOwnProfile && (
                <Button asChild>
                  <Link href="/generate">이미지 생성하기</Link>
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
