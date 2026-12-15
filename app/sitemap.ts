import { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";
import { routing } from "@/i18n/routing";
import { localizedUrl } from "@/lib/metadata";
import { LEGAL_VERSION } from "@/constants/legal.constants";

type Page = Omit<MetadataRoute.Sitemap[number], "url" | "alternates"> & {
  /** 언어 접두사를 뺀 경로 */
  path: string;
};

/**
 * 한 페이지를 언어마다 한 항목씩 싣는다. 모든 언어가 접두사를 다는 주소라(/ko, /en) 각 언어 주소가
 * 따로 색인돼야 하고, 항목마다 hreflang으로 번역본끼리 묶는다.
 */
const forEachLocale = ({ path, ...page }: Page): MetadataRoute.Sitemap => {
  const languages = Object.fromEntries(
    routing.locales.map((locale) => [locale, localizedUrl(path, locale)]),
  );
  return routing.locales.map((locale) => ({
    ...page,
    url: localizedUrl(path, locale),
    alternates: { languages },
  }));
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 정적 페이지들
  const staticPages: MetadataRoute.Sitemap = [
    {
      path: "/",
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
    {
      path: "/generate",
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    },
    // 약관은 시행일에만 바뀐다.
    ...["/terms", "/privacy"].map((path) => ({
      path,
      lastModified: new Date(`${LEGAL_VERSION}T00:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ].flatMap(forEachLocale);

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

    const imagePages: MetadataRoute.Sitemap = images.flatMap(
      (image: { id: number; updatedAt: Date }) =>
        forEachLocale({
          path: `/image/${image.id}`,
          lastModified: image.updatedAt,
          changeFrequency: "weekly",
          priority: 0.6,
        }),
    );

    return [...staticPages, ...imagePages];
  } catch (error) {
    console.error("Error generating sitemap:", error);
    // 에러 발생 시 정적 페이지만 반환
    return staticPages;
  }
}
