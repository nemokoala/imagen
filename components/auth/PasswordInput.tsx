"use client";

import { forwardRef, useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type">;

export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, id, style: _style, disabled, ...props }, ref) => {
    const t = useTranslations("auth.passwordInput");
    const [isVisible, setIsVisible] = useState(false);

    return (
      <div className="relative">
        <Input
          ref={ref}
          id={id}
          type={isVisible ? "text" : "password"}
          adornment="end"
          className={className}
          disabled={disabled}
          {...props}
        />
        <Button
          type="button"
          variant="muted"
          size="icon-xs"
          shape="round"
          className="absolute top-1/2 right-1 -translate-y-1/2"
          onClick={() => setIsVisible((current) => !current)}
          disabled={disabled}
          aria-label={isVisible ? t("hide") : t("show")}
          aria-pressed={isVisible}
        >
          {isVisible ? <EyeOff /> : <Eye />}
        </Button>
      </div>
    );
  },
);

PasswordInput.displayName = "PasswordInput";
