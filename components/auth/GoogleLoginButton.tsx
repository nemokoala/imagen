"use client";

import { useTranslations } from "next-intl";
import { PlainButton } from "@/components/ui/plain-button";
import { cn } from "@/lib/utils";

interface GoogleLoginButtonProps {
  disabled?: boolean;
  className?: string;
  isRegister?: boolean;
}

// Google 로그인 브랜드 가이드의 Light 테마 버튼(흰 바탕·회색 테두리)이다. G 로고 모양과 색은 바꾸지 않는다.
export function GoogleLoginButton({
  disabled = false,
  isRegister = false,
  className,
}: GoogleLoginButtonProps) {
  const t = useTranslations("auth.google");

  const handleGoogleLogin = () => {
    window.location.href = "/api/auth/google";
  };

  return (
    <PlainButton
      type="button"
      onClick={handleGoogleLogin}
      className={cn(
        "inline-flex items-center justify-center h-(--comp-control-h-md) w-full rounded-lg border border-google-border text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md) font-medium disabled:opacity-50 bg-google text-google-foreground hover:bg-google/90",
        className,
      )}
      disabled={disabled}
    >
      <svg className="mr-2 h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
        <path
          className="fill-google-logo-red"
          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
        />
        <path
          className="fill-google-logo-blue"
          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
        />
        <path
          className="fill-google-logo-yellow"
          d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
        />
        <path
          className="fill-google-logo-green"
          d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
        />
      </svg>
      {isRegister ? t("startButton") : t("loginButton")}
    </PlainButton>
  );
}
