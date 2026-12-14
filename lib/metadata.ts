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

/** 언어별 경로. 기본 언어(ko)는 접두사 없이, 나머지는 /en처럼 붙인다(i18n/routing.ts의 as-needed). */
export function localizedPath(path: string, locale: AppLocale): string {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`;
  if (!path || path === "/") return prefix || "/";
  return `${prefix}${path}`;
}

/** 언어별 절대 주소 */
export function localizedUrl(path: string, locale: AppLocale): string {
  return `${siteConfig.url}${localizedPath(path, locale)}`;
}

/**
 * canonical과 hreflang 대체 주소. 검색 엔진이 언어별 페이지를 같은 내용의 번역으로 묶게 한다.
 * x-default는 언어를 고르지 않은 사용자가 가는 기본 언어 주소다.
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
      "x-default": localizedUrl(path, routing.defaultLocale),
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
        { url: "/icon.png", sizes: "any" },
        { url: "/images/favicon.png", type: "image/png", sizes: "32x32" },
        { url: "/favicon.ico", sizes: "any" },
      ],
      apple: [
        { url: "/icon.png", sizes: "180x180", type: "image/png" },
        { url: "/images/favicon.png", sizes: "180x180", type: "image/png" },
      ],
      shortcut: "/icon.png",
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
      google: "U3jI9Lgs_ByKDr7UWJIUXbz0mufu5hgEOZdmC6Oz2LA",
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

export const createDefaultMetadata = (locale: AppLocale) =>
  createPageMetadata({ locale });
