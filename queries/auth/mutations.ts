import { FetchUtil } from "@/lib/Fetch.util";
import { LoginFormData, RegisterPayload } from "@/schemas/auth";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ErrorResponse } from "@/types/common.interfaces";
import {
  LoginResponse,
  RegisterResponse,
  LogoutResponse,
} from "@/types/auth.interfaces";
import { User } from "@/types/user.interfaces";
import type { SignupConsent } from "@/lib/user/consent";

export const useLoginMutation = (
  onSuccess: (data: LoginResponse) => void,
  onError: (error: ErrorResponse) => void,
) => {
  return useMutation({
    mutationFn: async (data: LoginFormData): Promise<LoginResponse> => {
      const response = await FetchUtil.post<LoginFormData>(
        "/api/auth/login",
        data,
      );
      return response as LoginResponse;
    },
    onSuccess: (response) => onSuccess(response),
    onError: (error) => onError(error as ErrorResponse),
  });
};

export const useRegisterMutation = (
  onSuccess: (response: RegisterResponse) => void,
  onError: (error: ErrorResponse) => void,
) => {
  return useMutation({
    mutationFn: async (data: RegisterPayload): Promise<RegisterResponse> => {
      const registerPayload: RegisterPayload = {
        nickname: data.nickname,
        email: data.email,
        password: data.password,
        consent: data.consent,
      };

      const response = await FetchUtil.post<RegisterPayload>(
        "/api/auth/register",
        registerPayload,
      );
      return response as RegisterResponse;
    },
    onSuccess: (response) => onSuccess(response),
    onError: (error) => onError(error as ErrorResponse),
  });
};

/** 소셜 약관 동의 화면에서 동의하고 가입한다. 가입하면 로그인된 사용자 정보를 돌려준다. */
export const useSocialSignupMutation = (
  onSuccess: (user: User) => void,
  onError: (error: ErrorResponse) => void,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (consent: SignupConsent): Promise<User> => {
      const response = await FetchUtil.post("/api/auth/social/signup", {
        consent,
      });
      return response as User;
    },
    onSuccess: (user) => {
      queryClient.setQueryData(["userInfo"], user);
      queryClient.removeQueries({ queryKey: ["socialSignupPending"] });
      onSuccess(user);
    },
    onError: (error) => onError(error as ErrorResponse),
  });
};

export const useLogoutMutation = (
  onSuccess: (response: LogoutResponse) => void,
  onError: (error: ErrorResponse) => void,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (): Promise<LogoutResponse> => {
      const response = await FetchUtil.post<Record<string, never>>(
        "/api/auth/logout",
        {},
      );
      return response as LogoutResponse;
    },
    onSuccess: (response) => {
      onSuccess(response);
      queryClient.removeQueries({ queryKey: ["userInfo"] });
    },
    onError: (error) => onError(error as ErrorResponse),
  });
};

/** 회원 탈퇴. 로컬 계정은 비밀번호를 함께 보낸다. */
export const useWithdrawMutation = (
  onSuccess: () => void,
  onError: (error: ErrorResponse) => void,
) => {
  return useMutation({
    mutationFn: async (password: string | null) => {
      await FetchUtil.delete("/api/users/me", password ? { password } : {});
    },
    onSuccess: () => onSuccess(),
    onError: (error) => onError(error as ErrorResponse),
  });
};

export const useUpdateProfile = (
  onSuccess?: (user: User) => void,
  onError?: (error: ErrorResponse) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: FormData) => {
      const response = await FetchUtil.patch("/api/users/me", data);
      return response as User;
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(["userInfo"], updatedUser);
      queryClient.invalidateQueries({ queryKey: ["user", updatedUser.id] });
      if (onSuccess) onSuccess(updatedUser);
    },
    onError: (error) => {
      if (onError) onError(error as ErrorResponse);
    },
  });
};
