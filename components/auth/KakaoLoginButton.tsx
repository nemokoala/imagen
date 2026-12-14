"use client";

import { useTranslations } from "next-intl";
import { PlainButton } from "@/components/ui/plain-button";
import { cn } from "@/lib/utils";

interface KakaoLoginButtonProps {
  disabled?: boolean;
  className?: string;
  isRegister?: boolean;
}

export function KakaoLoginButton({
  disabled = false,
  isRegister = false,
  className,
}: KakaoLoginButtonProps) {
  const t = useTranslations("auth.kakao");

  const handleKakaoLogin = () => {
    window.location.href = "/api/auth/kakao";
  };

  return (
    <PlainButton
      type="button"
      onClick={handleKakaoLogin}
      className={cn(
        "inline-flex items-center justify-center h-(--comp-control-h-md) w-full rounded-lg text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md) font-medium disabled:opacity-50 bg-kakao text-kakao-foreground hover:bg-kakao/90",
        className,
      )}
      disabled={disabled}
    >
      <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 3c5.799 0 10.5 3.664 10.5 8.185 0 4.52-4.701 8.184-10.5 8.184a13.5 13.5 0 0 1-1.727-.11l-4.408 2.883c-.501.265-.678.236-.472-.413l.892-3.678c-2.88-1.46-4.785-3.99-4.785-6.866C1.5 6.665 6.201 3 12 3z" />
      </svg>
      {isRegister ? t("startButton") : t("loginButton")}
    </PlainButton>
  );
}
