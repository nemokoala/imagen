"use client";

import {
  QueryClient,
  QueryClientProvider,
  isServer,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Toaster } from "@/components/ui/sonner";

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

// 하단 고정 버튼(lg 미만 생성·편집 제출 바 81px, 탐색의 bottom-9 이미지 생성 버튼 윗선 84px) 위에 토스트를 띄운다.
// 제출 직후 오류 토스트가 다시 누를 버튼을 가리지 않게 하려는 것이다. 버튼 높이를 바꾸면 이 값도 맞춘다.
const TOAST_OFFSET = { bottom: 96 };

let browserQueryClient: QueryClient | undefined;

/**
 * 서버에서는 요청마다 새 QueryClient를 만든다.
 * 모듈 스코프에 하나만 두면 서버 프로세스가 모든 요청과 캐시를 공유해
 * SSR prefetch 결과가 다른 사용자에게 노출될 수 있다.
 * 브라우저에서는 리렌더 간 캐시 유지를 위해 하나를 재사용한다.
 */
function getQueryClient() {
  if (isServer) return makeQueryClient();
  if (!browserQueryClient) browserQueryClient = makeQueryClient();
  return browserQueryClient;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <Toaster
        position="bottom-center"
        offset={TOAST_OFFSET}
        mobileOffset={TOAST_OFFSET}
        closeButton
        duration={4000}
      />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
