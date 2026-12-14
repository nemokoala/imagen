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
import { Layout } from "@/components/layout/Layout";
import {
  createRegisterSchema,
  type RegisterFormData,
  type RegisterPayload,
} from "@/schemas/auth";
import { FetchUtil } from "@/lib/Fetch.util";
import type { RegisterResponse } from "@/types/auth.interfaces";

export default function RegisterPage() {
  const t = useTranslations("auth");
  const tValidation = useTranslations("auth.validation");
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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

  async function onSubmit(data: RegisterFormData) {
    setError("");
    setLoading(true);

    try {
      const registerPayload: RegisterPayload = {
        nickname: data.nickname,
        email: data.email,
        password: data.password,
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
    </Layout.Content>
  );
}
