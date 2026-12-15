"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { KakaoLoginButton } from "@/components/auth/KakaoLoginButton";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { SignupConsentForm } from "@/components/auth/SignupConsentForm";
import { ErrorState } from "@/components/common/ErrorState";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSocialSignupPending } from "@/queries/auth/queries";
import { useSocialSignupMutation } from "@/queries/auth/mutations";
import { useUserStore } from "@/stores/userStore";
import { EMPTY_SIGNUP_CONSENT } from "@/lib/user/consent";

/**
 * 소셜(카카오·Google)로 처음 들어온 사람의 약관 동의 화면. 콜백은 계정을 만들지 않고 이리로 보내며,
 * 여기서 동의해야 계정이 생긴다(socialSignupService).
 */
export default function SocialConsentPage() {
  const t = useTranslations("auth.socialConsent");
  const router = useRouter();
  const { setUser } = useUserStore();
  const pending = useSocialSignupPending();
  const [consent, setConsent] = useState(EMPTY_SIGNUP_CONSENT);
  const [error, setError] = useState("");

  const signup = useSocialSignupMutation(
    (user) => {
      setUser(user);
      toast.success(t("successTitle"), {
        description: t("successDescription"),
      });
      router.replace("/");
    },
    (signupError) => setError(signupError.message || t("errorFallback")),
  );

  if (pending.isPending) {
    return (
      <Layout.Content className="flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-[380px]">
          <CardHeader>
            <CardTitle>{t("title")}</CardTitle>
            <CardDescription>{t("loadingDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center py-4">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
            </div>
          </CardContent>
        </Card>
      </Layout.Content>
    );
  }

  if (pending.isError) {
    return (
      <Layout.Content className="flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-[380px]">
          <ErrorState
            message={pending.error.message || t("errorFallback")}
            onRetry={() => pending.refetch()}
            isRetrying={pending.isFetching}
          />
        </div>
      </Layout.Content>
    );
  }

  if (!pending.data) {
    return (
      <Layout.Content className="flex items-center justify-center px-4 py-10">
        <Card className="w-full max-w-[380px]">
          <CardHeader>
            <CardTitle>{t("expiredTitle")}</CardTitle>
            <CardDescription>{t("expiredDescription")}</CardDescription>
          </CardHeader>
          {/* 어느 계정으로 시작했는지 알 수 없어 두 버튼을 모두 둔다. */}
          <CardFooter className="flex flex-col gap-3">
            <KakaoLoginButton isRegister />
            <GoogleLoginButton isRegister />
          </CardFooter>
        </Card>
      </Layout.Content>
    );
  }

  const provider = t(
    pending.data.provider === "google" ? "providerGoogle" : "providerKakao",
  );

  return (
    <Layout.Content className="relative flex min-h-fit items-center justify-center px-4 py-10">
      <Card className="w-full max-w-[380px]">
        <CardHeader>
          <CardTitle>{t("title")}</CardTitle>
          <CardDescription>
            {pending.data.name
              ? t("description", { name: pending.data.name, provider })
              : t("descriptionWithoutName", { provider })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <SignupConsentForm
            value={consent}
            onChange={setConsent}
            onSubmit={(agreed) => {
              setError("");
              signup.mutate(agreed);
            }}
            submitLabel={t("submit")}
            loading={signup.isPending}
            error={error}
            withEmailNotice={pending.data.canReceiveEmail}
          />
        </CardContent>
      </Card>
    </Layout.Content>
  );
}
