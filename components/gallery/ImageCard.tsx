"use client";

import { useServerMessage } from "@/lib/i18n/apiErrorMessages";
import { useLocale, useTranslations } from "next-intl";
import { Link, getPathname, useRouter } from "@/i18n/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
// import { Badge } from "@/components/ui/badge";
import { Share2, Heart, MessageCircle } from "lucide-react";
import Image from "next/image";
import { Image as ImageType } from "@/types/image.interfaces";
import { Skeleton } from "../ui/skeleton";
import { useToggleLikeMutation } from "@/queries/image/mutations";
import { useUserStore } from "@/stores/userStore";
import { toast } from "sonner";
import { getThumbnailUrl } from "@/lib/utils";
import { moveListOrigin, rememberListOrigin } from "@/lib/image/backToList";

interface ImageCardProps {
  image: ImageType;
  index?: number;
  /**
   * LCP 후보 이미지에만 true를 넘긴다.
   * 미지정 시 index 기준 첫 화면에 들어올 카드만 자동으로 우선 로딩한다.
   */
  priority?: boolean;
  /** 하단 정보 줄(프롬프트·좋아요·댓글·링크 복사)을 보여줄지. 기본값 true */
  showInfo?: boolean;
  /**
   * 상세 페이지 아래 이웃 이미지 카드일 때 지금 보는 이미지 번호.
   * 주면 기록을 쌓지 않고 바꿔(replace) 이동하고, 목록에서 들어온 기록을 이 카드로 옮긴다.
   * 주지 않으면 목록에서 누른 카드로 보고 기록을 남긴다(상세의 "목록으로"가 쓴다).
   */
  neighborOf?: number;
}

/** priority 미지정 시 우선 로딩할 카드 개수 (첫 화면 한 줄 분량) */
const AUTO_PRIORITY_COUNT = 4;

export function ImageCard({
  image,
  index,
  priority,
  showInfo = true,
  neighborOf,
}: ImageCardProps) {
  const t = useTranslations("gallery");
  const serverMessage = useServerMessage();
  const locale = useLocale();
  const router = useRouter();
  const prefetchedRef = useRef(false); // 중복 prefetch 방지
  const [isLoaded, setIsLoaded] = useState(false);
  const { isAuthenticated } = useUserStore();

  const likeMutation = useToggleLikeMutation(image.id);

  const isPriority =
    priority ?? (index !== undefined && index < AUTO_PRIORITY_COUNT);

  // 로컬에 저장한 생성 이미지는 미리 만든 썸네일을 변환 없이(unoptimized) 그대로 받는다.
  // 서버 CPU가 약해 스크롤할 때마다 Next 이미지 최적화로 변환하면 스켈레톤이 오래 남는다.
  // 썸네일을 받지 못하면 원본을 Next 이미지 최적화로 받는다.
  const thumbnailUrl = getThumbnailUrl(image.imageUrl);
  const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(
    null,
  );
  const thumbnailSrc =
    thumbnailUrl !== null && thumbnailUrl !== failedThumbnailUrl
      ? thumbnailUrl
      : null;

  const [liked, setLiked] = useState(image.isLiked);
  const [likeCount, setLikeCount] = useState(image.likeCount);

  // props가 변경되면 상태 동기화 (예: 리스트 새로고침 시)
  useEffect(() => {
    setLiked(image.isLiked);
    setLikeCount(image.likeCount);
  }, [image.isLiked, image.likeCount]);

  // 호버 시 router.prefetch 호출 - App Router에서 동적 라우트도 정상 동작
  const handleMouseEnter = useCallback(() => {
    if (!prefetchedRef.current) {
      router.prefetch(`/image/${image.id}`);
      prefetchedRef.current = true;
    }
  }, [router, image.id]);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // 새 탭·새 창으로 여는 클릭은 이 탭의 이동이 아니므로 남기지 않는다
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    if (neighborOf === undefined) rememberListOrigin(image.id);
    else moveListOrigin(neighborOf, image.id);
  };

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error(t("like.loginRequired"));
      return;
    }

    // 낙관적 업데이트
    const prevLiked = liked;
    const prevCount = likeCount;

    setLiked(!prevLiked);
    setLikeCount(prevLiked ? prevCount - 1 : prevCount + 1);

    try {
      const response = await likeMutation.mutateAsync();
      if (!response.success) {
        // 실패 시 롤백
        setLiked(prevLiked);
        setLikeCount(prevCount);
        toast.error(
          response.message ? serverMessage(response.message) : t("like.failed"),
        );
      }
    } catch (error: unknown) {
      // 에러 시 롤백
      setLiked(prevLiked);
      setLikeCount(prevCount);
      const message = error instanceof Error ? error.message : t("like.error");
      toast.error(message);
    }
  };

  return (
    <div className="h-full">
      <Link
        href={`/image/${image.id}`}
        prefetch={false}
        replace={neighborOf !== undefined}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        className="block h-full"
      >
        <Card
          className="overflow-hidden cursor-pointer group bg-background-plus border-0 gap-1 p-0 rounded-xl shadow-none transform-gpu h-full"
          style={{
            WebkitBackfaceVisibility: "hidden",
            backfaceVisibility: "hidden",
          }}
        >
          <div className="relative h-full">
            {/* 스켈레톤은 이미지 아래에 깐다. 위에 덮으면 가상 스크롤로 카드가 다시 마운트될 때
                캐시된 이미지도 onLoad가 올 때까지 한 번 회색으로 깜빡인다. */}
            {!isLoaded && <Skeleton className="absolute inset-0" />}
            <Image
              src={thumbnailSrc ?? image.imageUrl}
              unoptimized={thumbnailSrc !== null}
              alt={image.prompt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              priority={isPriority}
              // 카드는 가상 스크롤이 화면 근처(overscan)만 마운트하므로 마운트되면 바로 받는다.
              // 브라우저 지연 로딩은 화면에 꽤 가까워져야 받기 시작해서 빠르게 내리면 빈칸이 보였다.
              loading="eager"
              sizes="(max-width: 1024px) 50vw, (max-width: 1280px) 33vw, 25vw"
              onLoad={() => setIsLoaded(true)}
              onError={
                thumbnailSrc !== null
                  ? () => setFailedThumbnailUrl(thumbnailSrc)
                  : undefined
              }
            />

            {/* 모델 종류 */}
            {/* <div className="absolute top-2 right-2 z-20 flex flex-col gap-2">
              <Badge
                variant="secondary"
                className="text-xs bg-foreground/50 text-background border-0 shadow-lg self-end"
              >
                {image.model}
              </Badge>
            </div> */}

            {/* 하단 정보 오버레이: 마우스가 있는 기기에서는 호버·포커스 때만, 터치 기기에서는 항상 보인다 */}
            {showInfo && (
              <div className="absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-3 bg-gradient-to-t from-black/70 via-black/35 to-transparent px-3 pb-2.5 pt-10 text-white transition-opacity duration-200 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
                <p className="hidden min-w-0 flex-1 truncate text-xs font-medium [@media(hover:hover)]:block">
                  {image.prompt}
                </p>
                {/* 버튼은 누르기 쉽게 여백(px-1.5, h-6)을 두고, 줄 높이·오른쪽 끝은 음수 여백으로 예전과 맞춘다 */}
                <div className="-my-1 -mr-1.5 flex shrink-0 items-center gap-1.5">
                  <Button
                    variant="overlay"
                    size="xs"
                    onClick={handleLike}
                    aria-label={liked ? t("card.unlike") : t("card.like")}
                  >
                    <Heart
                      className={`size-3.5 ${liked ? "fill-like text-like" : ""}`}
                    />
                    <span className="font-medium">{likeCount}</span>
                  </Button>
                  <div className="flex items-center gap-1 px-1.5 text-white/90">
                    <MessageCircle className="size-3.5" />
                    <span className="text-xs font-medium">
                      {image.commentCount}
                    </span>
                  </div>
                  <Button
                    variant="overlay"
                    size="icon-xs"
                    aria-label={t("card.copyLink")}
                    className="text-white/70"
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      // 공유 링크도 지금 보는 언어의 주소로 복사한다
                      navigator.clipboard.writeText(
                        `${window.location.origin}${getPathname({ href: `/image/${image.id}`, locale })}`,
                      );
                      toast.success(t("card.linkCopied"));
                    }}
                  >
                    <Share2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            )}
          </div>
        </Card>
      </Link>
    </div>
  );
}
