import { FetchUtil } from "@/lib/Fetch.util";
import { useQuery } from "@tanstack/react-query";
import { PublicUser, User } from "@/types/user.interfaces";

export const useGetUserCredit = () => {
  return useQuery({
    queryKey: ["credit"],
    queryFn: async () => {
      const response = (await FetchUtil.get("/api/auth/credit")) as {
        credits: number;
      };
      return response.credits;
    },
  });
};

export const useGetUserInfo = ({ enabled }: { enabled: boolean }) => {
  return useQuery<User>({
    queryKey: ["userInfo"],
    queryFn: async (): Promise<User> => {
      const response = await FetchUtil.get("/api/users/me");
      return response as User;
    },
    enabled,
  });
};

export const useGetPublicUserById = (userId: number | null) => {
  return useQuery<PublicUser>({
    queryKey: ["user", userId],
    queryFn: async (): Promise<PublicUser> => {
      const response = await FetchUtil.get(`/api/users/${userId}`);
      return response as PublicUser;
    },
    enabled: !!userId,
  });
};

/** 카카오 약관 동의 화면: 가입을 기다리는 카카오 계정. 없거나 만료됐으면 pending이 null이다. */
export const useKakaoSignupPending = () => {
  return useQuery({
    queryKey: ["kakaoSignupPending"],
    queryFn: async () => {
      const response = (await FetchUtil.get("/api/auth/kakao/signup")) as {
        pending: { nickname: string; canReceiveEmail: boolean } | null;
      };
      return response.pending;
    },
    // 쿠키는 가입하거나 만료될 때만 바뀐다. 창을 다시 볼 때마다 다시 묻지 않는다.
    staleTime: Infinity,
    retry: false,
  });
};
