import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { createPageMetadata } from "@/lib/metadata";
import { Layout } from "@/components/layout/Layout";
import { TermsKo } from "@/components/legal/TermsKo";
import { TermsEn } from "@/components/legal/TermsEn";
import { formatLegalDate } from "@/lib/legal/legalDate";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "metadata.terms" });
  return createPageMetadata({
    locale,
    title: t("title"),
    description: t("description"),
    path: "/terms",
  });
}

export default async function TermsPage({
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
        <TermsEn effectiveDate={effectiveDate} />
      ) : (
        <TermsKo effectiveDate={effectiveDate} />
      )}
    </Layout.Content>
  );
}
