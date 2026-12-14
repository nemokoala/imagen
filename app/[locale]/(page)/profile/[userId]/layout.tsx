import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { createPageMetadata } from "@/lib/metadata";
import { routing } from "@/i18n/routing";

// 공개 프로필은 페이지가 클라이언트 컴포넌트라 메타데이터를 여기서 낸다.
// 레이아웃 기본값에는 주소가 없으므로, canonical·hreflang이 이 프로필 주소를 가리키게 path를 넘긴다.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; userId: string }>;
}): Promise<Metadata> {
  const { locale, userId } = await params;
  // 숫자가 아닌 주소는 프로필이 없으므로 주소 없는 레이아웃 기본값을 그대로 쓴다.
  if (!hasLocale(routing.locales, locale) || !/^\d+$/.test(userId)) return {};
  const t = await getTranslations({ locale, namespace: "metadata.profile" });
  return createPageMetadata({
    locale,
    title: t("title"),
    path: `/profile/${userId}`,
  });
}

export default function UserProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
