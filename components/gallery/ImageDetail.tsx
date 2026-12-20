"use client";

import { Button } from "@/components/ui/button";
import {
  Download,
  Trash2,
  ArrowLeft,
  Languages,
  Cpu,
  Maximize2,
  Copy,
  ChevronDown,
  Sparkles,
  WandSparkles,
  Pencil,
  Ellipsis,
} from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import { useDateFnsLocale } from "@/lib/i18n/dateLocale";
import { CommentSection } from "./comment/CommentSection";
import {
  useGetAdjacentImagesQuery,
  useGetCommentsQuery,
} from "@/queries/image/queries";
import { LikeButton } from "./LikeButton";
import { useDeleteImageMutation } from "@/queries/image/mutations";
import { useUserStore } from "@/stores/userStore";
import { toast } from "sonner";
import { useModal } from "@/providers/ModalProvider";
import { Link, useRouter } from "@/i18n/navigation";
import {
  cn,
  downloadImage,
  getThumbnailUrl,
  parseAspectRatio,
} from "@/lib/utils";
import { ImageRatio, Image as ImageType } from "@/types/image.interfaces";
import { Layout } from "../layout/Layout";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { ImageCard } from "./ImageCard";
import { useMarkAsReadByImageIdMutation } from "@/queries/notification/mutations";
import { ImageFullscreenViewer } from "@/components/common/ImageFullscreenViewer";
import { PlainButton } from "@/components/ui/plain-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MODEL_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { Model } from "@/types/model.interfaces";
import {
  ADJACENT_SLOT_COUNT,
  FALLBACK_LIST_URL,
} from "@/constants/image.constants";
import {
  readListOriginImageId,
  resolveBackTarget,
} from "@/lib/image/backToList";
import {
  EDIT_QUERY_PARAM,
  REMIX_QUERY_PARAM,
  canEditImage,
  isRemixable,
} from "@/lib/image/startFromImage";

/** 비율별 가로/세로 값. 실제 크기(size)를 읽지 못할 때만 틀 비율로 쓴다 */
const RATIO_VALUE: Record<ImageRatio, number> = {
  [ImageRatio.RATIO_1_1]: 1,
  [ImageRatio.RATIO_9_16]: 9 / 16,
  [ImageRatio.RATIO_16_9]: 16 / 9,
};

/** 좁은 화면 이전글·지금·다음글 줄의 칸 하나. 고정 폭으로 가로로 넘긴다 */
const ADJACENT_SLOT_CLASS = "aspect-square w-40 shrink-0 snap-center sm:w-44";

/**
 * 넓은 화면 이미지 아래 썸네일 줄. 모든 칸(`ADJACENT_SLOT_COUNT`)을 한 줄에 같은 폭으로 놓는다.
 * 칸 수는 `ADJACENT_PER_SIDE`에서 오므로 Tailwind 클래스에 숫자를 박지 않는다.
 */
const ADJACENT_FILMSTRIP_STYLE = {
  gridTemplateColumns: `repeat(${ADJACENT_SLOT_COUNT}, minmax(0, 1fr))`,
} as CSSProperties;

/** 제목으로 보여줄 프롬프트 최대 길이 (넘으면 아래에 전체 프롬프트를 따로 보여준다) */
const TITLE_MAX_LENGTH = 60;

interface ImageDetailProps {
  image: ImageType;
  prevImages?: ImageType[];
  nextImages?: ImageType[];
  /**
   * 서버가 로그인 여부를 확정하지 못해(액세스 토큰만 만료) 이웃 이미지의 isLiked를 채우지 못했는지.
   * true면 클라이언트에서 다시 받아 바꾼다. 그대로 두면 좋아요한 이웃 카드가 빈 하트로 보이고,
   * 누르면 화면은 켜지는데 서버는 원래 좋아요를 지운다(토글).
   */
  adjacentLikesUnresolved?: boolean;
}

export function ImageDetail({
  image: initialImage,
  prevImages: serverPrevImages = [],
  nextImages: serverNextImages = [],
  adjacentLikesUnresolved = false,
}: ImageDetailProps) {
  const t = useTranslations("imageDetail");
  const dateLocale = useDateFnsLocale();
  const router = useRouter();
  const [imageData, setImageData] = useState<ImageType>(initialImage);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  // 다 받은 원본 주소와 받지 못한 썸네일 주소. 불리언 대신 주소를 두어 이미지가 바뀌면 따로 되돌리지 않아도 된다.
  const [loadedImageUrl, setLoadedImageUrl] = useState<string | null>(null);
  const [failedThumbnailUrl, setFailedThumbnailUrl] = useState<string | null>(
    null,
  );
  const { changeModalContent } = useModal();
  const { user, isAuthenticated } = useUserStore();

  // image prop이 변경될 때만 업데이트
  useEffect(() => {
    if (initialImage) {
      setImageData(initialImage);
    }
  }, [initialImage]);

  // 이미지 상세 페이지 진입 시 관련 알림 읽음 처리
  const markAsReadByImageIdMutation = useMarkAsReadByImageIdMutation();
  useEffect(() => {
    if (imageData?.id && user) {
      markAsReadByImageIdMutation.mutate(imageData.id, {
        onError: (error) => {
          // 알림 읽음 처리 실패는 조용히 처리 (사용자 경험에 영향 없음)
          console.error("알림 읽음 처리 실패:", error);
        },
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageData?.id, user?.id]);

  // 좁은 화면에서 이전글·다음글 줄은 가로로 넘기는데, 처음에는 왼쪽 끝(가장 오래된 이미지)이 보인다.
  // 지금 이미지 칸을 가운데로 옮겨 둔다. 넓은 화면은 이 줄을 숨기므로(크기 0) 아무 일도 없다.
  const adjacentStripRef = useRef<HTMLDivElement>(null);
  const currentSlotRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = adjacentStripRef.current;
    const currentSlot = currentSlotRef.current;
    if (!strip || !currentSlot) return;
    strip.scrollLeft =
      currentSlot.offsetLeft -
      (strip.clientWidth - currentSlot.clientWidth) / 2;
  }, [imageData?.id]);

  // TanStack Query hooks
  const { data: comments = [] } = useGetCommentsQuery(imageData?.id ?? null);
  const { data: refetchedAdjacent } = useGetAdjacentImagesQuery(
    initialImage.id,
    adjacentLikesUnresolved,
  );
  const prevImages = refetchedAdjacent?.prevImages ?? serverPrevImages;
  const nextImages = refetchedAdjacent?.nextImages ?? serverNextImages;
  const deleteImageMutation = useDeleteImageMutation();

  // 삭제 권한 확인: 본인 이미지이거나 어드민인 경우
  const canDelete =
    imageData &&
    user &&
    (imageData.user.id === user.id || user.role === "admin");

  // 더보기 메뉴의 "이미지 삭제"는 메뉴가 닫힌 뒤에 확인 창을 연다. 메뉴 항목에서 바로 열면 창이 그 항목을
  // 돌아갈 곳으로 기억하는데, 항목은 메뉴와 함께 사라져 창을 닫으면 포커스가 페이지 처음으로 빠진다.
  // 메뉴가 닫히며 포커스가 더보기 버튼으로 돌아간 다음에 열면, 창을 닫을 때 더보기 버튼으로 돌아온다.
  const deleteRequestedRef = useRef(false);
  const openRequestedDeleteModal = () => {
    if (!deleteRequestedRef.current) return;
    deleteRequestedRef.current = false;
    showDeleteModal();
  };

  const showDeleteModal = () => {
    changeModalContent(
      {
        title: t("deleteModal.title"),
        content: t("deleteModal.content"),
        cancelable: true,
        confirmText: t("deleteModal.confirm"),
      },
      handleDelete,
    );
  };

  const handleDelete = async () => {
    if (!imageData) return;
    try {
      await deleteImageMutation.mutateAsync(imageData.id);
      toast.success(t("deleted"));
      router.push("/"); // 홈으로 이동
    } catch (error) {
      console.error(error);
      toast.error(t("deleteFailed"));
    }
  };

  if (!imageData) return null;

  const prompt = imageData.prompt || "";
  const isTitleTruncated = prompt.length > TITLE_MAX_LENGTH;
  const title = prompt
    ? isTitleTruncated
      ? prompt.substring(0, TITLE_MAX_LENGTH) + "..."
      : prompt
    : t("fallbackTitle");
  const modelLabel =
    MODEL_CREDIT_SETTINGS[imageData.model as Model]?.label ?? imageData.model;
  const orderedPrevImages = [...prevImages].reverse();
  const hasAdjacent = prevImages.length > 0 || nextImages.length > 0;
  const imageAspectRatio = parseAspectRatio(
    imageData.size,
    RATIO_VALUE[imageData.ratio] ?? 1,
  );
  // 원본은 변환 없이 받는 수 MB짜리 PNG라 받는 만큼 위에서부터 그려진다. 그동안 썸네일을 밑그림으로 깔고
  // 원본은 다 받은 뒤에 드러낸다. 밑그림이 없으면(외부 이미지, 썸네일 실패) 숨기지 않는다. 숨기면 빈 틀만 남는다.
  const thumbnailUrl = getThumbnailUrl(imageData.imageUrl);
  const placeholderSrc =
    thumbnailUrl !== null && thumbnailUrl !== failedThumbnailUrl
      ? thumbnailUrl
      : null;
  const isOriginalHidden =
    placeholderSrc !== null && loadedImageUrl !== imageData.imageUrl;

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(prompt);
      toast.success(t("promptCopied"));
    } catch {
      toast.error(t("promptCopyFailed"));
    }
  };

  // 생성 페이지는 비로그인이면 프록시가 홈으로 돌려보내 이 화면을 잃는다. 좋아요처럼 여기서 막고 알린다.
  const requireLogin =
    (message: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      if (isAuthenticated) return;
      event.preventDefault();
      toast.error(message);
    };

  // 목록(갤러리·프로필)에서 들어와 이웃 카드로만 넘겼으면 바로 전 기록이 그 목록이라 뒤로 간다.
  // 필터·스크롤이 그대로 나온다. 다른 길(생성 페이지·로그인·알림·공유 링크)로 들어왔으면 기본 목록으로 보낸다.
  const goBackToList = () => {
    const navigation = (
      window as Window & { navigation?: { canGoBack: boolean } }
    ).navigation;
    const target = resolveBackTarget({
      listOriginImageId: readListOriginImageId(),
      currentImageId: imageData.id,
      canGoBack: navigation?.canGoBack,
    });
    if (target === "back") router.back();
    else router.push(FALLBACK_LIST_URL);
  };

  return (
    <Layout.Content className="px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto w-full max-w-6xl">
        <Button
          variant="muted"
          size="sm"
          onClick={goBackToList}
          className="-ml-2 mb-4"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backToList")}
        </Button>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
          {/* 이미지: 틀 없이 화면 높이에 맞춰 보여준다.
              넓은 화면은 이 칸의 높이를 고정하고 이웃 썸네일 줄을 바닥에 둔다. 칸 높이가 이미지 비율을 따르면
              이웃으로 넘길 때마다 줄이 수백 px씩 오르내려, 방금 누른 자리에서 줄이 도망간다.
              sticky 위치는 칸의 원래 자리("목록으로" 버튼 + mb-4. 스크롤 영역의 위 여백은 sticky 기준에 이미 들어 있다)와
              같게 둔다. 0에 붙이면 댓글을 읽느라 내린 뒤 이웃을 누를 때, 새 페이지가 맨 위부터 그려지며 칸이 그만큼 다시 내려온다. */}
          <div className="lg:sticky lg:top-[calc(var(--comp-control-h-sm)+1rem)] lg:flex lg:h-[calc(100dvh-190px)] lg:flex-col lg:gap-3 lg:self-start">
            {/* 남은 높이를 이미지 무대로 쓴다. 무대 크기(cqw·cqh) 안에 비율을 지켜 들어가는 가장 큰 틀을 가운데에 둔다 */}
            <div className="lg:flex lg:min-h-0 lg:flex-1 lg:items-center lg:justify-center lg:[container-type:size]">
              <PlainButton
                onClick={() => setIsFullscreenOpen(true)}
                aria-label={t("viewFullSize")}
                // 틀은 요청 비율(ratio)이 아니라 실제 크기(size)로 잡는다. Qwen 편집 결과처럼
                // 원본 크기를 따르는 이미지는 요청 비율과 달라서, 비율로 잡으면 위아래·좌우가 빈다.
                // 무대가 이미지보다 넓거나 높아도 틀은 이미지에 맞춘다. 빈 곳은 틀 밖으로 남긴다.
                className="group relative mx-auto block w-full max-w-[min(100%,calc(65dvh*var(--r)))] cursor-zoom-in overflow-hidden rounded-2xl bg-muted shadow-xl shadow-black/10 lg:w-[min(100cqw,calc(100cqh*var(--r)))] lg:max-w-none dark:shadow-black/40"
                style={
                  {
                    "--r": imageAspectRatio,
                    aspectRatio: imageAspectRatio,
                  } as CSSProperties
                }
              >
                {placeholderSrc && (
                  // 목록·이웃 카드가 받은 썸네일과 같은 주소다. 변환을 거치지 않아야(unoptimized) 캐시에서 바로 나온다
                  <Image
                    src={placeholderSrc}
                    alt=""
                    aria-hidden
                    fill
                    className="object-contain"
                    unoptimized
                    loading="eager"
                    fetchPriority="high"
                    onError={() => setFailedThumbnailUrl(placeholderSrc)}
                  />
                )}
                <Image
                  src={imageData.imageUrl}
                  alt={prompt || t("fallbackTitle")}
                  title={prompt || t("fallbackTitle")}
                  fill
                  className={cn(
                    "object-contain transition-opacity duration-300 motion-reduce:transition-none",
                    isOriginalHidden && "opacity-0",
                  )}
                  unoptimized
                  priority
                  itemProp="image"
                  onLoad={() => setLoadedImageUrl(imageData.imageUrl)}
                />
                <span className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md transition-opacity [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Maximize2 className="size-4" />
                </span>
              </PlainButton>
            </div>

            {/* 넓은 화면 이웃 썸네일 줄: 왼쪽이 오래된 쪽인 시간순. 칸이 작아 카드 정보 줄과 배지는 빼고 테두리로만 표시한다.
                좁은 화면 줄(아래)과 따로 그린다. 한 벌로 옮겨 놓으면 좁은 화면에서 탭 순서와 보이는 순서가 어긋난다. */}
            {hasAdjacent && (
              <section
                aria-label={t("adjacentLabel")}
                style={ADJACENT_FILMSTRIP_STYLE}
                className="hidden shrink-0 gap-2 lg:grid"
              >
                {orderedPrevImages.map((prevImage) => (
                  <div key={prevImage.id} className="aspect-square min-w-0">
                    <ImageCard
                      image={prevImage}
                      showInfo={false}
                      neighborOf={imageData.id}
                    />
                  </div>
                ))}
                <div
                  aria-current="page"
                  className="relative aspect-square min-w-0 rounded-xl ring-2 ring-primary ring-offset-2 ring-offset-background"
                >
                  <div inert className="h-full">
                    <ImageCard image={imageData} showInfo={false} />
                  </div>
                  <span className="sr-only">{t("currentImage")}</span>
                </div>
                {nextImages.map((nextImage) => (
                  <div key={nextImage.id} className="aspect-square min-w-0">
                    <ImageCard
                      image={nextImage}
                      showInfo={false}
                      neighborOf={imageData.id}
                    />
                  </div>
                ))}
              </section>
            )}

            <ImageFullscreenViewer
              open={isFullscreenOpen}
              onOpenChange={setIsFullscreenOpen}
              src={imageData.imageUrl}
              alt={prompt || t("fallbackTitle")}
              ratio={imageData.ratio}
            />
          </div>

          {/* 정보 · 댓글: 구분선 없이 간격으로만 나눈다 */}
          <div className="flex min-w-0 flex-col">
            <h1 className="break-keep text-2xl font-bold leading-snug tracking-tight text-foreground md:text-detail-title">
              {title}
            </h1>

            {/* 작성자 줄: 다운로드만 밖에 두고 가끔 쓰는 동작(프롬프트 복사, 삭제)은 더보기에 넣는다.
                좋아요는 아래 댓글 머리로 옮겨 반응을 한곳에 모은다. 닉네임이 길면 줄이 넘치지 않게 자른다. */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <Link
                href={`/profile/${imageData.user.id}`}
                className="flex min-w-0 items-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
              >
                <ProfileAvatar
                  profileImageUrl={imageData.user.profileImageUrl || ""}
                  nickname={imageData.user.nickname || ""}
                  size="small"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-semibold text-foreground">
                    {imageData.user.nickname}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(imageData.createdAt), "yy.MM.dd HH:mm", {
                      locale: dateLocale,
                    })}
                  </span>
                </span>
              </Link>

              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  variant="outline"
                  size="icon-control"
                  onClick={() => downloadImage(imageData.imageUrl, prompt)}
                  aria-label={t("download")}
                  title={t("download")}
                >
                  <Download className="h-4 w-4" />
                </Button>
                {(prompt || canDelete) && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon-control"
                        aria-label={t("moreActions")}
                        title={t("moreActions")}
                      >
                        <Ellipsis className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      onCloseAutoFocus={openRequestedDeleteModal}
                    >
                      {prompt && (
                        <DropdownMenuItem onSelect={copyPrompt}>
                          <Copy />
                          {t("copyPrompt")}
                        </DropdownMenuItem>
                      )}
                      {prompt && canDelete && <DropdownMenuSeparator />}
                      {canDelete && (
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => {
                            deleteRequestedRef.current = true;
                          }}
                        >
                          <Trash2 />
                          {t("deleteImage")}
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            </div>

            {/* 이 이미지에서 시작하기: 두 버튼을 한 줄에 반씩 둔다. 하나만 있으면 한 줄을 다 쓰고,
                화면이 버튼 글자보다 좁아지면 한 줄에 하나씩 쌓는다. */}
            {(isRemixable(imageData) || canEditImage(imageData)) && (
              <div className="mt-4 flex flex-wrap gap-2">
                {/* 편집 결과는 프롬프트가 편집 지시문이라 다시 만들 수 없어 버튼을 두지 않는다(isRemixable) */}
                {isRemixable(imageData) && (
                  <Button asChild className="flex-1">
                    {/* 생성 페이지는 로그인이 필요해 크롤러는 랜딩으로 돌려보내진다. 이미지마다 생기는 주소라 따라가지 않게 한다 */}
                    <Link
                      href={`/generate?${REMIX_QUERY_PARAM}=${imageData.id}`}
                      rel="nofollow"
                      onClick={requireLogin(t("remixLoginRequired"))}
                    >
                      <WandSparkles className="h-4 w-4" />
                      {t("remix")}
                    </Link>
                  </Button>
                )}
                {/* 다른 회원의 이미지도 편집 원본으로 쓸 수 있다. 편집 결과도 이어서 편집한다. */}
                {canEditImage(imageData) && (
                  <Button asChild variant="outline" className="flex-1">
                    <Link
                      href={`/generate?${EDIT_QUERY_PARAM}=${imageData.id}`}
                      rel="nofollow"
                      onClick={requireLogin(t("editLoginRequired"))}
                    >
                      <Pencil className="h-4 w-4" />
                      {t("editImage")}
                    </Link>
                  </Button>
                )}
              </div>
            )}

            {/* 프롬프트는 제목에서 잘린 경우에만 전체를 다시 보여준다.
                보정 결과(생성은 묘사, 편집은 지시문)는 접지 않고 본문으로 둔다. 검색 엔진이 읽을 설명이 이것뿐이다. */}
            {(isTitleTruncated ||
              imageData.enhancedPrompt ||
              imageData.translatedPrompt) && (
              <div className="mt-7 space-y-3">
                {isTitleTruncated && (
                  <p className="whitespace-pre-wrap text-body leading-relaxed text-subtitle">
                    {prompt}
                  </p>
                )}
                {imageData.enhancedPrompt && (
                  <section aria-labelledby="image-description-heading">
                    <h2
                      id="image-description-heading"
                      className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
                    >
                      <Sparkles className="h-4 w-4" />
                      {t("enhancedPrompt")}
                    </h2>
                    {/* 보정 결과는 영어로 받는다. 한국어 페이지 안의 영어 문단임을 검색 엔진·스크린 리더에 알린다. */}
                    <p
                      lang="en"
                      className="mt-2 whitespace-pre-wrap text-body leading-relaxed text-subtitle"
                    >
                      {imageData.enhancedPrompt}
                    </p>
                  </section>
                )}
                {imageData.translatedPrompt && (
                  <details className="group">
                    <summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
                      <Languages className="h-4 w-4" />
                      {t("translatedPrompt")}
                      <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {imageData.translatedPrompt}
                    </p>
                  </details>
                )}
              </div>
            )}

            {/* 모델 · 크기 · 카테고리 */}
            <div className="mt-6 flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-soft px-2.5 py-1 font-medium text-primary-soft-foreground">
                <Cpu className="h-3.5 w-3.5" />
                {modelLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 tabular-nums text-muted-foreground">
                <Maximize2 className="h-3.5 w-3.5" />
                {imageData.size}
              </span>
              {imageData.categories?.map((category) => (
                <Link
                  key={category.id}
                  href={`/explore?categories=${category.slug}`}
                  className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground transition-colors hover:text-foreground"
                >
                  #{category.name}
                </Link>
              ))}
            </div>

            {/* 댓글: 머리 줄 오른쪽에 좋아요를 두어 반응(좋아요·댓글)을 한곳에서 본다 */}
            <section className="mt-10 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                  {t("comments.title")}
                  <span className="font-medium text-muted-foreground">
                    {comments.length}
                  </span>
                </h2>
                <LikeButton imageId={imageData.id} />
              </div>
              <CommentSection imageId={imageData.id} />
            </section>
          </div>
        </div>

        {/* 좁은 화면 이전/다음 이미지: 이전글 · 지금 이미지 · 다음글을 왼쪽이 오래된 쪽인 시간순으로 한 줄에 놓아,
            지금 이미지가 어디쯤인지 보이게 한다. 가로로 넘기며 처음에는 지금 이미지를 가운데에 둔다.
            넓은 화면은 이미지 아래 썸네일 줄(위)을 쓴다. */}
        {hasAdjacent && (
          // 제목 없이 줄만 둔다. 지금 이미지 표시만으로 앞뒤가 읽힌다
          <section className="mt-16 lg:hidden" aria-label={t("adjacentLabel")}>
            <div
              ref={adjacentStripRef}
              className="relative -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 pt-1 md:-mx-8 md:px-8"
            >
              {orderedPrevImages.map((prevImage) => (
                <div key={prevImage.id} className={ADJACENT_SLOT_CLASS}>
                  <ImageCard image={prevImage} neighborOf={imageData.id} />
                </div>
              ))}

              <div
                ref={currentSlotRef}
                aria-current="page"
                className={cn(
                  ADJACENT_SLOT_CLASS,
                  "relative rounded-xl ring-2 ring-primary ring-offset-2 ring-offset-background",
                )}
              >
                {/* 지금 보는 이미지라 눌러도 갈 곳이 없다. 링크·좋아요를 막는다.
                    좋아요·댓글 수는 바로 위 본문에 있으므로 카드의 정보 줄은 뺀다(같은 숫자를 두 번 보여 주지 않는다) */}
                <div inert className="h-full">
                  <ImageCard image={imageData} showInfo={false} />
                </div>
                <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
                  {t("currentImage")}
                </span>
              </div>

              {nextImages.map((nextImage) => (
                <div key={nextImage.id} className={ADJACENT_SLOT_CLASS}>
                  <ImageCard image={nextImage} neighborOf={imageData.id} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Layout.Content>
  );
}
