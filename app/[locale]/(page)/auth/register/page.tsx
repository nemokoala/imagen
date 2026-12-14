"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { KakaoLoginButton } from "@/components/auth/KakaoLoginButton";
import { GoogleLoginButton } from "@/components/auth/GoogleLoginButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { SignupConsentForm } from "@/components/auth/SignupConsentForm";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Layout } from "@/components/layout/Layout";
import {
  createRegisterSchema,
  type RegisterFormData,
  type RegisterPayload,
} from "@/schemas/auth";
import { FetchUtil } from "@/lib/Fetch.util";
import { EMPTY_SIGNUP_CONSENT, type SignupConsent } from "@/lib/user/consent";
import type { RegisterResponse } from "@/types/auth.interfaces";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tValidation = useTranslations("auth.validation");
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [consent, setConsent] = useState(EMPTY_SIGNUP_CONSENT);
  // 검사를 통과한 입력값. 값이 있으면 약관 동의 모달을 띄우고, 동의하면 이 값으로 가입한다.
  // 약관을 폼 안에 펼치면 폼이 너무 길어져 모달로 뺐다.
  const [pendingForm, setPendingForm] = useState<RegisterFormData | null>(null);

  const registerSchema = useMemo(
    () => createRegisterSchema(tValidation),
    [tValidation],
  );

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      nickname: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  function onSubmit(data: RegisterFormData) {
    setError("");
    setPendingForm(data);
  }

  async function register(agreed: SignupConsent) {
    if (!pendingForm) return;
    setLoading(true);

    try {
      const registerPayload: RegisterPayload = {
        nickname: pendingForm.nickname,
        email: pendingForm.email,
        password: pendingForm.password,
        consent: agreed,
      };

      const responseData = (await FetchUtil.post(
        "/api/auth/register",
        registerPayload,
      )) as RegisterResponse;

      toast.success(t("register.successTitle"), {
        description: t("register.successDescription"),
      });

      router.push(
        `/auth/verify-email?email=${encodeURIComponent(responseData.email)}&sent=1`,
      );
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : t("register.errorFallback");

      // 이미 쓰는 이메일처럼 폼에서 고칠 오류가 대부분이라 모달을 닫고 폼 위에 보인다.
      // 고른 동의 항목은 남겨 두어 다시 열면 그대로다.
      setPendingForm(null);
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Layout.Content className="relative flex items-center justify-center px-4 py-10 min-h-fit">
      <Card className="w-full max-w-[380px]">
        <CardHeader>
          <CardTitle>{t("register.title")}</CardTitle>
          <CardDescription>{t("register.description")}</CardDescription>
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
                name="nickname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("register.nickname")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("register.nicknamePlaceholder")}
                        disabled={loading}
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
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("common.email")}</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="example@email.com"
                        disabled={loading}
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
                        disabled={loading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("register.confirmPassword")}</FormLabel>
                    <FormControl>
                      <PasswordInput
                        placeholder={t("register.confirmPasswordPlaceholder")}
                        disabled={loading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="mt-8 flex flex-col space-y-4">
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? t("register.submitting") : t("common.register")}
              </Button>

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
                <KakaoLoginButton disabled={loading} isRegister />
                <GoogleLoginButton disabled={loading} isRegister />
              </div>

              <div className="text-center text-sm text-muted-foreground">
                {t("register.hasAccount")}{" "}
                <Link
                  href="/auth/login"
                  className="text-primary underline-offset-4 hover:underline"
                >
                  {t("common.login")}
                </Link>
              </div>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Dialog
        open={pendingForm !== null}
        onOpenChange={(open) => {
          // 가입 요청 중에는 닫지 않는다.
          if (!open && !loading) setPendingForm(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("register.consentTitle")}</DialogTitle>
            <DialogDescription>
              {t("register.consentDescription")}
            </DialogDescription>
          </DialogHeader>
          <SignupConsentForm
            value={consent}
            onChange={setConsent}
            onSubmit={register}
            submitLabel={t("register.consentSubmit")}
            loading={loading}
            // 모달의 제목·버튼·여백을 뺀 높이. 320×568 화면에서도 버튼이 화면 안에 남는다.
            fieldsClassName="max-h-[calc(100dvh-18rem)] overflow-y-auto"
          />
        </DialogContent>
      </Dialog>
    </Layout.Content>
  );
}
