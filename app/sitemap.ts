import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { routing } from "@/i18n/routing";
import { localizedUrl } from "@/lib/metadata";

// 같은 페이지의 언어별 주소. 검색 엔진이 번역본끼리 묶도록 hreflang으로 알린다.
const languageAlternates = (path: string) => ({
  languages: Object.fromEntries(
    routing.locales.map((locale) => [locale, localizedUrl(path, locale)]),
  ),
});

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 정적 페이지들
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: localizedUrl("/", routing.defaultLocale),
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
      alternates: languageAlternates("/"),
    },
    {
      url: localizedUrl("/generate", routing.defaultLocale),
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: languageAlternates("/generate"),
    },
  ];

  // 동적 이미지 페이지들
  try {
    const images = await prisma.generatedImage.findMany({
      select: {
        id: true,
        updatedAt: true,
      },
      orderBy: {
        updatedAt: "desc",
      },
      take: 1000, // 최대 1000개 이미지만 포함
    });

    const imagePages: MetadataRoute.Sitemap = images.map(
      (image: { id: number; updatedAt: Date }) => ({
        url: localizedUrl(`/image/${image.id}`, routing.defaultLocale),
        lastModified: image.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.6,
        alternates: languageAlternates(`/image/${image.id}`),
      }),
    );

    return [...staticPages, ...imagePages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // 에러 발생 시 정적 페이지만 반환
    return staticPages;
  }
}
