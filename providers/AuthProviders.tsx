"use client";

import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { useGetUserInfo } from "@/queries/auth/queries";
import { hasCookie } from "@/lib/server-utils";
import { identifySentryUser } from "@/lib/sentry/user";

export default function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, setUser } = useUserStore();
  const [hasAccessToken, setHasAccessToken] = useState(false);
  const { data: userInfo } = useGetUserInfo({
    enabled: !user && !isLoading && hasAccessToken,
  });

  useEffect(() => {
    const checkAccessToken = async () => {
      const hasAccessToken = await hasCookie("accessToken");
      const hasRefreshToken = await hasCookie("refreshToken");
      setHasAccessToken(hasAccessToken || hasRefreshToken);
    };
    checkAccessToken();
  }, []);

  useEffect(() => {
    if (userInfo) {
      setUser(userInfo);
    }
  }, [userInfo, user, setUser]);

  // 브라우저 오류에도 사용자 ID를 붙인다. 로그아웃하면 user가 비어 떼어진다.
  const userId = user?.id;
  useEffect(() => {
    identifySentryUser(userId);
  }, [userId]);
  return <>{children}</>;
}
