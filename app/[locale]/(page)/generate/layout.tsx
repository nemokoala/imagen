import { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { createPageMetadata } from "@/lib/metadata";
import { routing } from "@/i18n/routing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "metadata.generate" });
  return createPageMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/generate",
  });
}

export default function ImageGenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
