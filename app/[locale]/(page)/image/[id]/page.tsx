import { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { cookies } from "next/headers";
import { imageService } from "@/lib/services/image/imageService";
import { ImageDetail } from "@/components/gallery/ImageDetail";
import { StructuredData } from "@/components/seo/StructuredData";
import { authService } from "@/lib/services/auth/authService";
import { ADJACENT_PER_SIDE } from "@/constants/image.constants";
import { REFRESH_TOKEN_COOKIE } from "@/constants/auth.constants";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates, localizedUrl, OG_LOCALES } from "@/lib/metadata";

interface PageProps {
  params: Promise<{ locale: string; id: string }>;
}

const baseUrl =
  process.env.NEXT_PUBLIC_BASE_URL || "https://imagen.nemokoala.com";

// 이미지 URL을 절대 경로로 변환
function getAbsoluteImageUrl(imageUrl: string): string {
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    return imageUrl;
  }
  return `${baseUrl}${imageUrl.startsWith("/") ? "" : "/"}${imageUrl}`;
}

// 같은 요청 내에서 getImageById 호출을 캐싱
const getCachedImage = cache(async (id: number) => {
  return await imageService.getImageById(id);
});

// 같은 요청 내에서 getAdjacentImages 호출을 캐싱
const getCachedAdjacentImages = cache(
  async (id: number, currentUserId: number | undefined) => {
    return await imageService.getAdjacentImages(
      id,
      ADJACENT_PER_SIDE,
      currentUserId,
    );
  },
);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id);
  const { locale } = resolvedParams;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "imageDetail" });

  if (isNaN(id)) {
    return {
      title: t("meta.notFound"),
      metadataBase: new URL(baseUrl),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  try {
    const image = await getCachedImage(id);

    if (!image) {
      return {
        title: t("meta.notFound"),
        metadataBase: new URL(baseUrl),
        robots: {
          index: false,
          follow: false,
        },
      };
    }

    const prompt = image.prompt || t("fallbackTitle");
    const truncatedPrompt =
      prompt.length > 50 ? prompt.substring(0, 50) + "..." : prompt;
    const absoluteImageUrl = getAbsoluteImageUrl(image.imageUrl);
    const creator = image.user?.nickname || t("meta.anonymous");
    const pagePath = `/image/${id}`;
    const pageUrl = localizedUrl(pagePath, locale);

    // 키워드 생성
    const keywords = [
      t("meta.keyword"),
      "ImageGen",
      "Stable Diffusion",
      "AI Art",
      image.model,
      creator,
      ...prompt.split(" ").slice(0, 10), // 프롬프트 앞부분을 키워드로 추가
    ].filter(Boolean);

    // 고유한 title/description 생성
    // 설명은 프롬프트 보정 결과가 있으면 그것을 쓴다. 짧은 프롬프트보다 이미지를 잘 설명한다.
    const modelLabel = image.model || "AI";
    const pageTitle = t("meta.title", {
      prompt: truncatedPrompt,
      model: modelLabel,
      creator,
    });
    const describedAs = image.enhancedPrompt || prompt;
    const pageDescription = t("meta.description", {
      creator,
      model: modelLabel,
      text:
        describedAs.length > 100
          ? `${describedAs.substring(0, 150)}...`
          : describedAs,
    });

    return {
      title: pageTitle,
      description: pageDescription,
      keywords: keywords,
      metadataBase: new URL(baseUrl),
      openGraph: {
        title: pageTitle,
        description: pageDescription,
        type: "article",
        url: pageUrl,
        siteName: "ImageGen",
        locale: OG_LOCALES[locale],
        images: [
          {
            url: absoluteImageUrl,
            width: 1024,
            height: 1024,
            alt: prompt,
            type: "image/png",
          },
        ],
      },
      twitter: {
        card: "summary_large_image",
        title: pageTitle,
        description: pageDescription,
        images: [absoluteImageUrl],
      },
      alternates: localeAlternates(pagePath, locale),
      robots: {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
          "max-video-preview": -1,
        },
      },
      other: {
        image_src: absoluteImageUrl,
        "og:image:secure_url": absoluteImageUrl,
        "og:image:width": "1024",
        "og:image:height": "1024",
      },
    };
  } catch (error) {
    console.error("Error generating metadata:", error);
    return {
      title: t("meta.notFound"),
      metadataBase: new URL(baseUrl),
      robots: {
        index: false,
        follow: false,
      },
    };
  }
}

export default async function ImagePage({ params }: PageProps) {
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id);
  const { locale } = resolvedParams;

  if (isNaN(id) || !hasLocale(routing.locales, locale)) {
    notFound();
  }
  const t = await getTranslations({ locale, namespace: "imageDetail" });

  // 이웃 카드의 좋아요 여부(isLiked)를 채우려고 로그인 사용자를 본다. 서버 컴포넌트는 쿠키를 고칠 수 없어
  // 토큰을 갱신하지 못하므로 액세스 토큰만 확인한다(explore 페이지와 같다).
  const cookieStore = await cookies();
  let currentUserId: number | undefined;
  try {
    currentUserId = await authService.getUserIdFromCookie(cookieStore);
  } catch {
    currentUserId = undefined;
  }
  // 액세스 토큰(30분)은 만료됐지만 리프레시 토큰이 남아 있으면 실제로는 로그인 사용자다.
  // isLiked가 모두 false로 나가므로 클라이언트가 API로 다시 받는다(API 라우트는 갱신까지 한다).
  const adjacentLikesUnresolved =
    currentUserId === undefined &&
    !!cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

  let image;
  let adjacentImages;
  try {
    image = await getCachedImage(id);
    adjacentImages = await getCachedAdjacentImages(id, currentUserId);
    console.log(image);
  } catch (error) {
    console.error("Error fetching image:", error);
    notFound();
  }

  if (!image) {
    notFound();
  }

  // imageService.getImageById가 이미 Image 타입을 반환하므로 변환 불필요
  const absoluteImageUrl = getAbsoluteImageUrl(image.imageUrl);
  const pageUrl = localizedUrl(`/image/${image.id}`, locale);
  const creatorName = image.user?.nickname || t("meta.anonymous");

  return (
    <>
      <StructuredData
        type="ImageObject"
        imageObject={{
          contentUrl: absoluteImageUrl,
          url: pageUrl,
          name: image.prompt || t("fallbackTitle"),
          description: t("meta.structuredDescription", {
            prompt: image.prompt,
            hasEnhanced: image.enhancedPrompt ? "true" : "false",
            enhanced: image.enhancedPrompt?.replace(/\.?$/, ".") ?? "",
            creator: creatorName,
            model: image.model,
          }),
          creator: {
            "@type": "Person",
            name: creatorName,
          },
          dateCreated: image.createdAt,
          encodingFormat: "image/png",
          width: 1024,
          height: 1024,
          license: "https://creativecommons.org/licenses/by/4.0/",
        }}
      />
      <ImageDetail
        image={image}
        prevImages={adjacentImages?.prevImages || []}
        nextImages={adjacentImages?.nextImages || []}
        adjacentLikesUnresolved={adjacentLikesUnresolved}
      />
    </>
  );
}
