import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/**
 * 이용약관·개인정보 처리방침 링크. 처리방침은 늘 찾기 쉬운 곳에 두어야 해서(개인정보 보호법 제30조)
 * 로그인 화면과 프로필 수정에 둔다. 처리방침은 다른 링크와 구분되게 굵게 보인다.
 */
export function LegalLinks({ className }: { className?: string }) {
  const t = useTranslations("common.legal");

  return (
    <nav
      aria-label={t("label")}
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground",
        className,
      )}
    >
      <Link
        href="/terms"
        className="underline-offset-4 hover:text-foreground hover:underline"
      >
        {t("terms")}
      </Link>
      <span aria-hidden>·</span>
      <Link
        href="/privacy"
        className="font-semibold text-foreground underline-offset-4 hover:underline"
      >
        {t("privacy")}
      </Link>
    </nav>
  );
}
