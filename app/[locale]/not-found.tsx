import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Home, Images } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata.notFound");
  return { title: t("title"), description: t("description") };
}

export default async function NotFound() {
  const t = await getTranslations("common.notFound");
  return (
    <main className="relative min-h-[calc(100dvh-60px)] flex items-center justify-center px-6">
      <div className="text-center flex flex-col items-center max-w-3xl mx-auto">
        <span className="inline-flex items-center gap-2 mb-6 text-xs font-semibold uppercase tracking-eyebrow text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          Page Not Found
        </span>

        <h1 className="text-7xl md:text-9xl font-extrabold tracking-tight leading-none mb-6 text-foreground">
          404
        </h1>

        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4 tracking-tight">
          {t("title")}
        </h2>

        <p className="text-base md:text-lg text-muted-foreground mb-10 max-w-xl mx-auto leading-relaxed">
          {t.rich("description", {
            br: () => <br className="hidden md:block" />,
          })}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button asChild size="lg">
            <Link href="/">
              <Home className="size-5" />
              {t("home")}
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/explore">
              <Images className="size-5" />
              {t("explore")}
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
