"use client";

import { useServerMessage } from "@/lib/i18n/apiErrorMessages";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { toast } from "sonner";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FetchUtil } from "@/lib/Fetch.util";
import type {
  ResendVerificationResponse,
  VerifyEmailResponse,
} from "@/types/auth.interfaces";
import type { ErrorResponse } from "@/types/common.interfaces";

type VerifyStatus = "sent" | "verifying" | "verified" | "error";

export default function VerifyEmailContent() {
  const t = useTranslations("auth");
  const serverMessage = useServerMessage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const sent = searchParams.get("sent");
  const resent = searchParams.get("resent");

  const [status, setStatus] = useState<VerifyStatus>(
    token ? "verifying" : "sent",
  );
  const [message, setMessage] = useState(
    token
      ? t("verifyEmail.verifying")
      : resent
        ? t("verifyEmail.resent")
        : sent
          ? t("verifyEmail.sent")
          : t("verifyEmail.pending"),
  );
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus("sent");
      return;
    }

    const currentToken = token;
    let isMounted = true;

    async function verifyEmail() {
      try {
        const responseData = (await FetchUtil.get(
          `/api/auth/verify-email?token=${encodeURIComponent(currentToken)}`,
        )) as VerifyEmailResponse & ErrorResponse;

        if (!isMounted) {
          return;
        }

        setStatus("verified");
        setMessage(serverMessage(responseData.message));
        toast.success(t("verifyEmail.verifiedTitle"), {
          description: t("verifyEmail.verifiedToastDescription"),
        });
      } catch (error) {
        if (!isMounted) {
          return;
        }

        const errorMessage =
          error instanceof Error ? error.message : t("verifyEmail.failed");

        setStatus("error");
        setMessage(errorMessage);
      }
    }

    verifyEmail();

    return () => {
      isMounted = false;
    };
  }, [token, t, serverMessage]);

  async function handleResend() {
    if (!email) {
      toast.error(t("verifyEmail.noEmail"));
      return;
    }

    setIsResending(true);

    try {
      const responseData = (await FetchUtil.post(
        "/api/auth/resend-verification",
        { email },
      )) as ResendVerificationResponse & ErrorResponse;

      setStatus("sent");
      setMessage(serverMessage(responseData.message));

      toast.success(t("common.resentTitle"), {
        description: t("common.checkInbox"),
      });

      router.replace(
        `/auth/verify-email?email=${encodeURIComponent(email)}&resent=1`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t("common.resendFailed");

      toast.error(t("common.resendFailedTitle"), {
        description: errorMessage,
      });
    } finally {
      setIsResending(false);
    }
  }

  return (
    <Layout.Content className="flex items-center justify-center px-4">
      <Card className="w-full max-w-[380px]">
        <CardHeader>
          <CardTitle>
            {status === "verified"
              ? t("verifyEmail.verifiedTitle")
              : t("verifyEmail.title")}
          </CardTitle>
          <CardDescription>
            {email
              ? t("verifyEmail.descriptionWithEmail", { email })
              : t("verifyEmail.descriptionWithoutEmail")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert variant={status === "error" ? "destructive" : "success"}>
            <AlertDescription>{message}</AlertDescription>
          </Alert>

          {status === "verifying" && (
            <div className="flex items-center justify-center py-4">
              <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-primary" />
            </div>
          )}
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          {status !== "verified" && email && (
            <Button
              type="button"
              className="w-full"
              disabled={isResending || status === "verifying"}
              onClick={handleResend}
            >
              {isResending
                ? t("common.resending")
                : t("common.resendVerification")}
            </Button>
          )}

          {status === "verified" ? (
            <Button asChild className="w-full">
              <Link href="/auth/login">{t("verifyEmail.goToLogin")}</Link>
            </Button>
          ) : (
            <Button asChild className="w-full" variant="outline">
              <Link href="/auth/login">{t("verifyEmail.loginPage")}</Link>
            </Button>
          )}

          <Button asChild className="w-full" variant="ghost">
            <Link href="/auth/register">{t("verifyEmail.backToRegister")}</Link>
          </Button>
        </CardFooter>
      </Card>
    </Layout.Content>
  );
}
