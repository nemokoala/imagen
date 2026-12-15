"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { PlainButton } from "@/components/ui/plain-button";
import { Separator } from "@/components/ui/separator";
import {
  hasRequiredConsent,
  isAllConsentChecked,
  setAllConsent,
  type SignupConsent,
} from "@/lib/user/consent";
import { cn } from "@/lib/utils";

interface SignupConsentFieldsProps {
  value: SignupConsent;
  onChange: (value: SignupConsent) => void;
  /** 메일을 받을 수 없는 계정(카카오가 이메일을 주지 않은 계정)이면 false로 메일 항목을 숨긴다. */
  withEmailNotice?: boolean;
  disabled?: boolean;
  /** 필수 항목을 다 고르지 않고 제출했을 때. 빠진 필수 항목을 오류로 표시한다. */
  invalid?: boolean;
  /** 오류 문구 요소의 id. 필수 항목 체크박스가 이 설명을 가리킨다. */
  errorId?: string;
}

/**
 * 가입할 때 받는 약관 동의. 이메일 가입 폼과 카카오 가입 동의 화면이 함께 쓴다.
 * 이용약관·처리방침은 새 창으로 열어 입력하던 가입 폼이 사라지지 않게 한다.
 */
export function SignupConsentFields({
  value,
  onChange,
  withEmailNotice = true,
  disabled = false,
  invalid = false,
  errorId,
}: SignupConsentFieldsProps) {
  const t = useTranslations("auth.consent");
  const id = useId();
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const allChecked = isAllConsentChecked(value, withEmailNotice);
  const showRequiredError = invalid && !hasRequiredConsent(value);

  const set =
    (key: keyof SignupConsent) => (checked: boolean | "indeterminate") =>
      onChange({ ...value, [key]: checked === true });

  // 빠진 필수 항목만 오류로 표시하고 오류 문구를 가리킨다.
  const requiredCheckbox = (
    key: "ageConfirmed" | "termsAgreed" | "privacyAgreed",
  ) => (
    <Checkbox
      id={`${id}-${key}`}
      checked={value[key]}
      onCheckedChange={set(key)}
      disabled={disabled}
      aria-invalid={showRequiredError && !value[key] ? true : undefined}
      aria-describedby={showRequiredError ? errorId : undefined}
      className="mt-0.5"
    />
  );

  return (
    <fieldset className="space-y-3 rounded-lg border p-3" disabled={disabled}>
      <legend className="sr-only">{t("all")}</legend>
      <div className="flex items-start gap-2.5">
        <Checkbox
          id={`${id}-all`}
          checked={allChecked}
          onCheckedChange={(checked) =>
            onChange(setAllConsent(checked === true, withEmailNotice))
          }
          disabled={disabled}
          className="mt-0.5"
        />
        <div className="space-y-1">
          <label
            htmlFor={`${id}-all`}
            className="cursor-pointer text-sm leading-snug font-semibold"
          >
            {t("all")}
          </label>
          {withEmailNotice && (
            <p className="text-xs text-muted-foreground">{t("allHint")}</p>
          )}
        </div>
      </div>

      <Separator />

      <ul className="space-y-3">
        <li className="flex items-start gap-2.5">
          {requiredCheckbox("ageConfirmed")}
          <ConsentLabel
            htmlFor={`${id}-ageConfirmed`}
            badge={t("required")}
            required
          >
            {t("age")}
          </ConsentLabel>
        </li>

        <li className="flex items-start gap-2.5">
          {requiredCheckbox("termsAgreed")}
          <ConsentLabel
            htmlFor={`${id}-termsAgreed`}
            badge={t("required")}
            required
          >
            {t("terms")}
          </ConsentLabel>
          <Link
            href="/terms"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("viewTermsLabel")}
            className="ml-auto shrink-0 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
          >
            {t("view")}
          </Link>
        </li>

        <li className="space-y-2">
          <div className="flex items-start gap-2.5">
            {requiredCheckbox("privacyAgreed")}
            <ConsentLabel
              htmlFor={`${id}-privacyAgreed`}
              badge={t("required")}
              required
            >
              {t("privacy")}
            </ConsentLabel>
            <PlainButton
              aria-expanded={isPrivacyOpen}
              aria-controls={`${id}-privacy-summary`}
              onClick={() => setIsPrivacyOpen((open) => !open)}
              className="ml-auto shrink-0 text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground"
            >
              {isPrivacyOpen ? t("hidePrivacy") : t("showPrivacy")}
            </PlainButton>
          </div>
          {/* 동의를 받을 때 알려야 하는 네 가지(항목·목적·보유 기간·거부 권리)를 이 자리에서 보인다
              (개인정보 보호법 제15조 제2항). 전문은 처리방침에 있다. 모달이 작은 화면을 넘지 않게
              높이를 묶고 안에서 넘긴다(DialogContent의 높이는 공통 UI가 정한다). */}
          <div
            id={`${id}-privacy-summary`}
            hidden={!isPrivacyOpen}
            className="ml-6.5 max-h-40 space-y-2 overflow-y-auto rounded-md bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground"
          >
            <dl className="space-y-2">
              <div>
                <dt className="font-medium text-foreground">
                  {t("privacyItemsLabel")}
                </dt>
                <dd>{t("privacyItems")}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">
                  {t("privacyPurposeLabel")}
                </dt>
                <dd>{t("privacyPurpose")}</dd>
              </div>
              <div>
                <dt className="font-medium text-foreground">
                  {t("privacyRetentionLabel")}
                </dt>
                <dd>{t("privacyRetention")}</dd>
              </div>
            </dl>
            <p>{t("privacyRefusal")}</p>
            <p>
              {t.rich("privacyMore", {
                link: (chunks) => (
                  <Link
                    href="/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-foreground underline underline-offset-4"
                  >
                    {chunks}
                  </Link>
                ),
              })}
            </p>
          </div>
        </li>

        {withEmailNotice && (
          <li className="flex items-start gap-2.5">
            <Checkbox
              id={`${id}-emailNotice`}
              checked={value.emailNotice}
              onCheckedChange={set("emailNotice")}
              disabled={disabled}
              aria-describedby={`${id}-emailNotice-hint`}
              className="mt-0.5"
            />
            <div className="space-y-1">
              <ConsentLabel htmlFor={`${id}-emailNotice`} badge={t("optional")}>
                {t("emailNotice")}
              </ConsentLabel>
              <p
                id={`${id}-emailNotice-hint`}
                className="text-xs leading-relaxed text-muted-foreground"
              >
                {t("emailNoticeHint")}
              </p>
            </div>
          </li>
        )}
      </ul>
    </fieldset>
  );
}

function ConsentLabel({
  htmlFor,
  badge,
  required = false,
  children,
}: {
  htmlFor: string;
  badge: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    // 두 줄로 넘어가는 문구라 줄 간격이 없는 공통 Label(leading-none) 대신 기본 label을 쓴다.
    <label
      htmlFor={htmlFor}
      className="cursor-pointer text-sm leading-snug break-keep peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
    >
      <span
        className={cn(
          "mr-1 font-medium",
          required ? "text-primary" : "text-muted-foreground",
        )}
      >
        [{badge}]
      </span>
      {children}
    </label>
  );
}
