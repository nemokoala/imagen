import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { routing, type AppLocale } from "@/i18n/routing";

export const siteConfig = {
  name: "ImageGen",
  description: "AI로 이미지를 생성하고 공유하는 서비스",
  url: process.env.NEXT_PUBLIC_BASE_URL || "https://imagen.nemokoala.com",
  ogImage: "/images/logo.png",
  twitterHandle: "@imagegen",
  locale: "ko_KR",
};

export const OG_LOCALES: Record<AppLocale, string> = {
  ko: "ko_KR",
  en: "en_US",
};

/** 언어별 경로. 모든 언어가 접두사를 단다(/ko/explore, /en/explore). */
export function localizedPath(path: string, locale: AppLocale): string {
  if (!path || path === "/") return `/${locale}`;
  return `/${locale}${path}`;
}

/** 언어별 절대 주소 */
export function localizedUrl(path: string, locale: AppLocale): string {
  return `${siteConfig.url}${localizedPath(path, locale)}`;
}

/**
 * canonical과 hreflang 대체 주소. 검색 엔진이 언어별 페이지를 같은 내용의 번역으로 묶게 한다.
 * x-default는 접두사 없는 주소다. 프록시가 쿠키·브라우저 언어를 보고 /ko나 /en으로 보내므로,
 * 언어를 정하지 않은 방문자의 입구라는 x-default의 뜻에 맞다.
 */
export function localeAlternates(
  path: string,
  locale: AppLocale,
): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localizedUrl(path, locale),
    languages: {
      ...Object.fromEntries(
        routing.locales.map((l) => [l, localizedUrl(path, l)]),
      ),
      "x-default": `${siteConfig.url}${path || "/"}`,
    },
  };
}

export function createMetadata({
  locale,
  title,
  description,
  keywords = [],
  path = "",
  image,
  noIndex = false,
}: {
  locale: AppLocale;
  title?: string;
  description: string;
  keywords?: string[];
  path?: string;
  image?: string;
  noIndex?: boolean;
}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name;
  const fullDescription = description;
  const fullUrl = localizedUrl(path, locale);
  const ogImageUrl = image
    ? image.startsWith("http")
      ? image
      : `${siteConfig.url}${image}`
    : `${siteConfig.url}${siteConfig.ogImage}`;

  return {
    title: fullTitle,
    description: fullDescription,
    keywords,
    authors: [{ name: siteConfig.name }],
    creator: siteConfig.name,
    publisher: siteConfig.name,
    metadataBase: new URL(siteConfig.url),
    manifest: "/manifest.json",
    icons: {
      icon: [
        { url: "/icon.png", sizes: "512x512", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
        { url: "/images/favicon.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [
        { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/images/favicon.png",
    },
    alternates: localeAlternates(path, locale),
    openGraph: {
      type: "website",
      locale: OG_LOCALES[locale],
      alternateLocale: routing.locales
        .filter((l) => l !== locale)
        .map((l) => OG_LOCALES[l]),
      url: fullUrl,
      title: fullTitle,
      description: fullDescription,
      siteName: siteConfig.name,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: fullTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: fullDescription,
      images: [ogImageUrl],
      creator: siteConfig.twitterHandle,
    },
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    verification: {
      // 기존 Search Console 속성과 새 URL 접두사 속성 인증을 함께 유지한다.
      google: [
        "U3jI9Lgs_ByKDr7UWJIUXbz0mufu5hgEOZdmC6Oz2LA",
        "_KZv4u6U8TUignzgqAH9gG-mlCA9gTPv0L8doPOQ59I",
      ],
      // Naver Search Advisor verification code를 여기에 추가하세요
      // other: {
      //   "naver-site-verification": "your-naver-verification-code",
      // },
    },
  };
}

/**
 * 페이지 메타데이터. 사이트 공통 설명·키워드를 그 언어로 채운다.
 * title·description을 넘기지 않으면 사이트 기본값을 쓴다.
 */
export async function createPageMetadata(
  options: Omit<
    Parameters<typeof createMetadata>[0],
    "description" | "keywords"
  > & {
    description?: string;
  },
): Promise<Metadata> {
  const t = await getTranslations({
    locale: options.locale,
    namespace: "metadata",
  });
  return createMetadata({
    ...options,
    description: options.description ?? t("site.description"),
    keywords: t("site.keywords").split(","),
  });
}

/**
 * 레이아웃 기본 메타데이터. 자체 메타데이터가 없는 페이지(프로필·로그인 등)가 물려받으므로
 * canonical·hreflang·og:url처럼 주소를 가리키는 값은 뺀다. 넣어 두면 그 페이지들이 홈 주소를
 * 자기 canonical·번역본으로 내보내 검색 엔진이 홈의 사본으로 묶는다. 주소는 페이지가 path로 정한다.
 */
export async function createDefaultMetadata(
  locale: AppLocale,
): Promise<Metadata> {
  const { alternates: _alternates, ...metadata } = await createPageMetadata({
    locale,
  });
  if (metadata.openGraph) {
    const { url: _url, ...openGraph } = metadata.openGraph;
    metadata.openGraph = openGraph;
  }
  return metadata;
}
