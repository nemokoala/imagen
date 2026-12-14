"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { useUserStore } from "@/stores/userStore";
import { useGetUserInfo } from "@/queries/auth/queries";
import { Layout } from "@/components/layout/Layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useServerMessage } from "@/lib/i18n/apiErrorMessages";

export type SocialLoginProvider = "kakao" | "google";

interface SocialLoginCallbackProps {
  provider: SocialLoginProvider;
}

/**
 * 소셜 로그인 콜백 라우트가 로그인 쿠키를 구운 뒤 보내는 화면. 성공 표시(`<provider>_login=success`)를 받으면
 * 사용자 정보를 받아 스토어에 넣고 홈으로 보낸다. 카카오·구글이 같은 흐름이라 문구 네임스페이스만 다르다.
 */
function SocialLoginCallbackContent({ provider }: SocialLoginCallbackProps) {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useUserStore();
  // 서버 문구는 한국어 한 벌이라 영어 화면에서는 번역해 보인다(로그인 화면과 같다).
  const serverMessage = useServerMessage();
  const loginStatus = searchParams.get(`${provider}_login`);
  const error = searchParams.get("error");

  const { data: userInfo } = useGetUserInfo({
    enabled: loginStatus === "success" && !error,
  });

  useEffect(() => {
    // 에러가 있는 경우
    if (error) {
      toast.error(t("common.loginFailed"), {
        description: serverMessage(decodeURIComponent(error)),
      });
      setTimeout(() => {
        router.replace("/auth/login");
      }, 2000);
      return;
    }

    // 성공한 경우
    if (loginStatus === "success" && userInfo) {
      setUser(userInfo);
      toast.success(t(`${provider}.successTitle`), {
        description: t(`${provider}.successDescription`),
      });

      router.replace("/");
    }
  }, [
    provider,
    loginStatus,
    userInfo,
    error,
    setUser,
    router,
    t,
    serverMessage,
  ]);

  // 에러 표시
  if (error) {
    return (
      <Layout.Content className="flex items-center justify-center">
        <Card className="w-[350px]">
          <CardHeader>
            <CardTitle>{t("common.loginFailed")}</CardTitle>
            <CardDescription>
              {t(`${provider}.errorDescription`)}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>
                {serverMessage(decodeURIComponent(error))}
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </Layout.Content>
    );
  }

  // 로딩 중
  return <SocialLoginProcessingCard provider={provider} />;
}

// Suspense 대기 화면과 처리 중 화면이 같은 카드를 쓴다.
function SocialLoginProcessingCard({ provider }: SocialLoginCallbackProps) {
  const t = useTranslations("auth");

  return (
    <Layout.Content className="flex items-center justify-center">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>{t(`${provider}.processingTitle`)}</CardTitle>
          <CardDescription>
            {t(`${provider}.processingDescription`)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    </Layout.Content>
  );
}

export function SocialLoginCallback({ provider }: SocialLoginCallbackProps) {
  return (
    <Suspense fallback={<SocialLoginProcessingCard provider={provider} />}>
      <SocialLoginCallbackContent provider={provider} />
    </Suspense>
  );
}
