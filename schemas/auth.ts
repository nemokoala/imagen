import z from "zod";
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
} from "@/constants/user.constants";
import type { SignupConsent } from "@/lib/user/consent";

type AuthValidationKey =
  | "nicknameMin"
  | "nicknameMax"
  | "emailInvalid"
  | "emailRequired"
  | "passwordMin"
  | "passwordMax"
  | "passwordPattern"
  | "confirmPasswordRequired"
  | "passwordMismatch";

/**
 * 검증 문구를 화면 언어로 내도록 `useTranslations("auth.validation")`의 t를 받는다.
 * 이 스키마는 가입·로그인 화면에서만 쓴다. 서버는 authService가 같은 상수로 따로 검사한다.
 */
export type AuthValidationTranslator = (
  key: AuthValidationKey,
  values?: Record<string, number>,
) => string;

export function createRegisterSchema(t: AuthValidationTranslator) {
  return z
    .object({
      nickname: z
        .string()
        .min(
          NICKNAME_MIN_LENGTH,
          t("nicknameMin", { min: NICKNAME_MIN_LENGTH }),
        )
        .max(
          NICKNAME_MAX_LENGTH,
          t("nicknameMax", { max: NICKNAME_MAX_LENGTH }),
        ),
      email: z.string().email(t("emailInvalid")).min(1, t("emailRequired")),
      password: z
        .string()
        .min(6, t("passwordMin", { min: 6 }))
        .max(100, t("passwordMax", { max: 100 }))
        .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, t("passwordPattern")),
      confirmPassword: z.string().min(1, t("confirmPasswordRequired")),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: t("passwordMismatch"),
      path: ["confirmPassword"],
    });
}

export type RegisterFormData = z.infer<ReturnType<typeof createRegisterSchema>>;
/** 가입 요청 본문. 약관 동의는 폼이 아니라 폼 다음에 뜨는 약관 동의 모달에서 받는다. */
export type RegisterPayload = Omit<RegisterFormData, "confirmPassword"> & {
  consent: SignupConsent;
};

export function createLoginSchema(t: AuthValidationTranslator) {
  return z.object({
    email: z.string().email(t("emailInvalid")),
    password: z.string().min(6, t("passwordMin", { min: 6 })),
  });
}

export type LoginFormData = z.infer<ReturnType<typeof createLoginSchema>>;
