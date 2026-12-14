import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { createPageMetadata } from "@/lib/metadata";
import { Layout } from "@/components/layout/Layout";
import { PrivacyKo } from "@/components/legal/PrivacyKo";
import { PrivacyEn } from "@/components/legal/PrivacyEn";
import { formatLegalDate } from "@/lib/legal/legalDate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "metadata.privacy" });
  return createPageMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/privacy",
  });
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const effectiveDate = formatLegalDate(locale);

  return (
    <Layout.Content>
      {locale === "en" ? (
        <PrivacyEn effectiveDate={effectiveDate} />
      ) : (
        <PrivacyKo effectiveDate={effectiveDate} />
      )}
    </Layout.Content>
  );
}
