"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingButton } from "@/components/ui/loading-button";
import { SignupConsentFields } from "./SignupConsentFields";
import { hasRequiredConsent, type SignupConsent } from "@/lib/user/consent";

interface SignupConsentFormProps {
  value: SignupConsent;
  onChange: (value: SignupConsent) => void;
  /** 필수 항목에 모두 동의했을 때만 부른다. */
  onSubmit: (value: SignupConsent) => void;
  submitLabel: string;
  loading?: boolean;
  /** 서버가 돌려준 오류 문구 */
  error?: string;
  withEmailNotice?: boolean;
  /**
   * 동의 항목을 감싸는 영역의 클래스. 모달에서는 높이를 묶어 항목만 안에서 넘기고 가입 버튼은 늘 보이게 한다
   * (DialogContent는 화면 가운데에 고정되고 스스로 넘기지 않는다).
   */
  fieldsClassName?: string;
}

/**
 * 약관 동의와 가입 버튼. 이메일 가입의 약관 동의 모달과 카카오 가입 동의 화면이 함께 쓴다.
 * 동의 값은 부모가 들고 있어, 서버 오류로 모달을 닫았다 다시 열어도 고른 항목이 남는다.
 */
export function SignupConsentForm({
  value,
  onChange,
  onSubmit,
  submitLabel,
  loading = false,
  error,
  withEmailNotice = true,
  fieldsClassName,
}: SignupConsentFormProps) {
  const t = useTranslations("auth.validation");
  const errorId = useId();
  const [submitted, setSubmitted] = useState(false);
  const showRequiredError = submitted && !hasRequiredConsent(value);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasRequiredConsent(value)) onSubmit(value);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <div className={fieldsClassName}>
        <SignupConsentFields
          value={value}
          onChange={onChange}
          withEmailNotice={withEmailNotice}
          disabled={loading}
          invalid={showRequiredError}
          errorId={errorId}
        />
      </div>
      {showRequiredError && (
        <p id={errorId} className="text-sm text-destructive">
          {t("consentRequired")}
        </p>
      )}
      <LoadingButton type="submit" className="w-full" loading={loading}>
        {submitLabel}
      </LoadingButton>
    </form>
  );
}
