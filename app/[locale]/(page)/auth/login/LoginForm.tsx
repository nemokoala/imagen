"use client";

import { useServerMessage } from "@/lib/i18n/apiErrorMessages";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { KakaoLoginButton } from "@/components/auth/KakaoLoginButton";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { LegalLinks } from "@/components/legal/LegalLinks";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createLoginSchema, type LoginFormData } from "@/schemas/auth";
import { useUserStore } from "@/stores/userStore";
import { Layout } from "@/components/layout/Layout";
import { useLoginMutation } from "@/queries/auth/mutations";
import { FetchUtil } from "@/lib/Fetch.util";
import type { ErrorResponse } from "@/types/common.interfaces";

export default function LoginForm() {
  const t = useTranslations("auth");
  const serverMessage = useServerMessage();
  const tValidation = useTranslations("auth.validation");
  const router = useRouter();
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState<string | undefined>();
  const [isResending, setIsResending] = useState(false);
  const { login } = useUserStore();
  const searchParams = useSearchParams();
  const socialLoginError = searchParams.get("error");

  const loginSchema = useMemo(
    () => createLoginSchema(tValidation),
    [tValidation],
  );

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const emailValue = form.watch("email");

  const { mutate: loginMutation, isPending } = useLoginMutation(
    (data) => {
      setError("");
      setErrorCode(undefined);
      login(data.user);
      toast.success(t("login.successTitle"), {
        description: t("login.successDescription"),
      });
      router.push("/");
    },
    (loginError: ErrorResponse) => {
      const errorMessage = loginError?.message || t("login.errorFallback");

      toast.error(t("login.errorTitle"), {
        description: errorMessage,
      });
      setError(errorMessage);
      setErrorCode(loginError?.code);
    },
  );

  const onSubmit = (data: LoginFormData) => {
    setError("");
    setErrorCode(undefined);
    loginMutation(data);
  };

  async function handleResendVerification() {
    if (!emailValue) {
      toast.error(t("login.enterEmailFirst"));
      return;
    }

    setIsResending(true);

    try {
      await FetchUtil.post("/api/auth/resend-verification", {
        email: emailValue,
      });

      toast.success(t("common.resentTitle"), {
        description: t("common.checkInbox"),
      });

      router.push(
        `/auth/verify-email?email=${encodeURIComponent(emailValue)}&resent=1`,
      );
    } catch (resendError) {
      const message =
        resendError instanceof Error
          ? resendError.message
          : t("common.resendFailed");

      toast.error(t("common.resendFailedTitle"), {
        description: message,
      });
    } finally {
      setIsResending(false);
    }
  }

  useEffect(() => {
    if (socialLoginError) {
      toast.error(t("common.loginFailed"), {
        description: serverMessage(decodeURIComponent(socialLoginError)),
      });
    }
  }, [socialLoginError, t, serverMessage]);

  return (
    <Layout.Content className="relative flex items-center justify-center px-4">
      <Card className="w-full max-w-[380px]">
        <CardHeader>
          <CardTitle>{t("login.title")}</CardTitle>
          <CardDescription>{t("login.description")}</CardDescription>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("common.email")}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="example@email.com"
                        disabled={isPending || isResending}
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("common.password")}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={t("common.passwordPlaceholder")}
                        disabled={isPending || isResending}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="mt-8 flex flex-col space-y-4">
              <Button
                type="submit"
                className="w-full"
                disabled={isPending || isResending}
              >
                {isPending ? t("login.submitting") : t("common.login")}
              </Button>

              {errorCode === "EMAIL_NOT_VERIFIED" && (
                <Button
                  type="button"
                  className="w-full"
                  variant="outline"
                  disabled={isPending || isResending}
                  onClick={handleResendVerification}
                >
                  {isResending
                    ? t("common.resending")
                    : t("common.resendVerification")}
                </Button>
              )}

              <div className="relative w-full">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">
                    {t("common.or")}
                  </span>
                </div>
              </div>

              <div className="flex w-full flex-col gap-2">
                <KakaoLoginButton disabled={isPending || isResending} />
                <GoogleLoginButton disabled={isPending || isResending} />
              </div>

              <div className="text-sm text-muted-foreground text-center">
                {t("login.noAccount")}{" "}
                <Link
                  href="/auth/register"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {t("common.register")}
                </Link>
              </div>

              <LegalLinks className="justify-center" />
            </CardFooter>
          </form>
        </Form>
      </Card>
    </Layout.Content>
  );
}
