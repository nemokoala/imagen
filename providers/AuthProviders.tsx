"use client";

import { useEffect, useState } from "react";
import { useUserStore } from "@/stores/userStore";
import { useGetUserInfo } from "@/queries/auth/queries";
import { FetchUtil } from "@/lib/Fetch.util";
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
    // 토큰 쿠키는 HttpOnly라 서버에 묻는다. 서버 액션으로 묻지 않는다.
    // 서버 액션은 응답이 올 때까지 Next 라우터 상태를 Promise로 바꿔 두는데, 이 컴포넌트는 모든 페이지에서
    // 로드되자마자 돈다. 서버 컴포넌트 오류로 오류 경계를 그리는 렌더와 겹치면 운영 빌드에서
    // 오류 화면 대신 React #310으로 화면이 비었다(e2e/page-load.spec.ts).
    const checkAccessToken = async () => {
      const { hasSession } = (await FetchUtil.get("/api/auth/session")) as {
        hasSession: boolean;
      };
      setHasAccessToken(hasSession);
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
