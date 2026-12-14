"use client";

import { useEffect } from "react";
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
import { Suspense } from "react";

function KakaoCallbackContent() {
  const t = useTranslations("auth");
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useUserStore();
  const kakaoLogin = searchParams.get("kakao_login");
  const error = searchParams.get("error");

  const { data: userInfo } = useGetUserInfo({
    enabled: kakaoLogin === "success" && !error,
  });

  useEffect(() => {
    // 에러가 있는 경우
    if (error) {
      toast.error(t("common.loginFailed"), {
        description: decodeURIComponent(error),
      });
      setTimeout(() => {
        router.replace("/auth/login");
      }, 2000);
      return;
    }

    // 성공한 경우
    if (kakaoLogin === "success" && userInfo) {
      setUser(userInfo);
      toast.success(t("kakao.successTitle"), {
        description: t("kakao.successDescription"),
      });

      router.replace("/");
    }
  }, [kakaoLogin, userInfo, error, setUser, router, t]);

  // 에러 표시
  if (error) {
    return (
      <Layout.Content className="flex items-center justify-center">
        <Card className="w-[350px]">
          <CardHeader>
            <CardTitle>{t("common.loginFailed")}</CardTitle>
            <CardDescription>{t("kakao.errorDescription")}</CardDescription>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>{decodeURIComponent(error)}</AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </Layout.Content>
    );
  }

  // 로딩 중
  return <KakaoProcessingCard />;
}

// Suspense 대기 화면과 처리 중 화면이 같은 카드를 쓴다.
function KakaoProcessingCard() {
  const t = useTranslations("auth.kakao");

  return (
    <Layout.Content className="flex items-center justify-center">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>{t("processingTitle")}</CardTitle>
          <CardDescription>{t("processingDescription")}</CardDescription>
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

export default function KakaoCallbackPage() {
  return (
    <Suspense fallback={<KakaoProcessingCard />}>
      <KakaoCallbackContent />
    </Suspense>
  );
}
