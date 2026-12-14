import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NotFoundContent } from "@/components/common/NotFoundContent";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata.notFound");
  return { title: t("title"), description: t("description") };
}

// 페이지가 notFound()를 부를 때 언어 레이아웃(헤더 포함) 안에 그린다.
// 맞는 경로가 없는 주소는 app/global-not-found.tsx가 그린다.
export default function NotFound() {
  return <NotFoundContent className="min-h-[calc(100dvh-60px)]" />;
}
