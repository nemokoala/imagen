"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUserStore } from "@/stores/userStore";
import { UserManagement } from "@/components/admin/UserManagement";
import { CreditSettingsComponent } from "@/components/admin/CreditSettings";
import { CloudLimitSettingsComponent } from "@/components/admin/CloudLimitSettings";
import { ImageManagement } from "@/components/admin/ImageManagement";
import { LlmSettingsComponent } from "@/components/admin/LlmSettings";
import { AttendanceSettingsComponent } from "@/components/admin/AttendanceSettings";
import { Layout } from "@/components/layout/Layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { useUrlParams } from "@/hooks/use-url-params";

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading } = useUserStore();
  const { getParam, setParam } = useUrlParams();
  const activeTab = getParam("tab") || "users";

  const handleTabChange = (value: string) => {
    setParam("tab", value);
  };

  useEffect(() => {
    if (!isLoading) {
      if (!user) {
        router.push("/auth/login");
        return;
      }
      if (user.role !== "admin") {
        router.push("/");
        return;
      }
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <Layout.Content className="flex items-center justify-center">
        <div>로딩 중...</div>
      </Layout.Content>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <Layout.Content className="h-[calc(100dvh-60px)] overflow-y-auto">
      {/* 넓은 화면에서 표 열이 끝없이 벌어지지 않게 프로필과 같은 읽는 폭(max-w-6xl)으로 둔다. */}
      <div className="mx-auto w-full max-w-6xl px-4 py-6 md:px-6">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          {/* 탭 5개가 휴대폰 폭보다 넓어서 넘치면 가로로 스크롤한다.
              가운데 정렬이면 넘친 왼쪽 끝이 잘려 스크롤로도 닿지 않으므로 왼쪽 정렬로 둔다.
              데스크톱 스크롤바가 트랙 높이를 잡아먹어 탭을 찌그러뜨리므로 숨긴다. */}
          <TabsList className="scrollbar-hide max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="users">유저 관리</TabsTrigger>
            <TabsTrigger value="images">이미지 관리</TabsTrigger>
            <TabsTrigger value="credits">크레딧 비용 설정</TabsTrigger>
            <TabsTrigger value="llm">LLM 모델 설정</TabsTrigger>
            <TabsTrigger value="attendance">출석</TabsTrigger>
          </TabsList>
          <TabsContent value="users" className="mt-6">
            <UserManagement />
          </TabsContent>
          <TabsContent value="images" className="mt-6">
            <ImageManagement />
          </TabsContent>
          <TabsContent value="credits" className="mt-6 space-y-10">
            <CreditSettingsComponent />
            <CloudLimitSettingsComponent />
          </TabsContent>
          <TabsContent value="llm" className="mt-6">
            <LlmSettingsComponent />
          </TabsContent>
          <TabsContent value="attendance" className="mt-6">
            <AttendanceSettingsComponent />
          </TabsContent>
        </Tabs>
      </div>
    </Layout.Content>
  );
}
