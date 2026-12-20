"use client";

import { Languages } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "../ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { routing, type AppLocale } from "@/i18n/routing";
import { useChangeLocale } from "@/hooks/use-change-locale";

/**
 * 비로그인 헤더의 언어 선택. 비로그인 사용자는 프로필 설정에 들어갈 수 없어서 헤더에 둔다.
 * 로그인하면 프로필 설정에서 바꾼다.
 */
export function LocaleSwitcher() {
  const t = useTranslations("common.language");
  const { locale, changeLocale, isPending } = useChangeLocale();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="muted"
          size="icon"
          shape="round"
          aria-label={t("label")}
          disabled={isPending}
        >
          <Languages className="h-[18px] w-[18px]" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{t("label")}</DropdownMenuLabel>
        <DropdownMenuRadioGroup
          value={locale}
          onValueChange={(next) => changeLocale(next as AppLocale)}
        >
          {routing.locales.map((l) => (
            <DropdownMenuRadioItem key={l} value={l} lang={l}>
              {t(l)}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
