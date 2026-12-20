"use client";

import { useId, useSyncExternalStore, type ReactNode } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/ui/segmented-control";
import { routing, type AppLocale } from "@/i18n/routing";
import { useChangeLocale } from "@/hooks/use-change-locale";

const THEMES = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
] as const;

type ThemeChoice = (typeof THEMES)[number]["value"];

const emptySubscribe = () => () => {};

/** 프로필 설정: 화면 언어와 테마. 로그인하면 헤더 대신 여기서 바꾼다. */
export function ProfileSettings() {
  const t = useTranslations("profile.settings");

  return (
    <div className="w-full">
      <div className="mb-4 w-full">
        <h2 className="mb-2 text-2xl font-bold text-foreground">
          {t("title")}
        </h2>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>

      <Card variant="flush" className="divide-y divide-border">
        <LanguageSetting />
        <ThemeSetting />
      </Card>
    </div>
  );
}

function SettingRow({
  labelId,
  label,
  description,
  children,
}: {
  labelId: string;
  label: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p id={labelId} className="font-medium text-foreground">
          {label}
        </p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function LanguageSetting() {
  const t = useTranslations("profile.settings");
  const tLanguage = useTranslations("common.language");
  const labelId = useId();
  const { locale, changeLocale, isPending } = useChangeLocale();

  return (
    <SettingRow
      labelId={labelId}
      label={t("language")}
      description={t("languageDescription")}
    >
      <SegmentedControl<AppLocale>
        aria-labelledby={labelId}
        value={locale}
        onValueChange={changeLocale}
        disabled={isPending}
      >
        {routing.locales.map((l) => (
          <SegmentedControlItem key={l} value={l} lang={l}>
            {tLanguage(l)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </SettingRow>
  );
}

function ThemeSetting() {
  const t = useTranslations("profile.settings");
  const labelId = useId();
  const { theme, setTheme } = useTheme();
  // 고른 테마는 브라우저 저장소에만 있다. 하이드레이션 전에는 서버와 같게 자리만 그려 두고,
  // 끝난 뒤에 실제 값으로 그린다. 먼저 그리면 다른 항목이 잠깐 선택돼 보인다.
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  return (
    <SettingRow
      labelId={labelId}
      label={t("theme")}
      description={t("themeDescription")}
    >
      {isHydrated ? (
        <SegmentedControl<ThemeChoice>
          aria-labelledby={labelId}
          value={(theme as ThemeChoice | undefined) ?? "system"}
          onValueChange={setTheme}
        >
          {THEMES.map(({ value, icon: Icon }) => (
            <SegmentedControlItem key={value} value={value}>
              <Icon aria-hidden />
              {t(`themes.${value}`)}
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      ) : (
        <Skeleton className="h-11 w-72 rounded-lg" />
      )}
    </SettingRow>
  );
}
