import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";
import createNextIntlPlugin from "next-intl/plugin";

// 요청마다 언어와 메시지를 정하는 설정(i18n/request.ts)을 next-intl에 연결한다.
const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: false,
  reactCompiler: true,
  output: "standalone",
  // local-dev(-H 0.0.0.0)를 같은 와이파이의 휴대폰에서 PC IP로 열 때 HMR 등 dev 리소스 요청을 허용한다.
  // Next 16.5부터 목록에 없는 호스트의 요청은 막는다. dev 서버에만 쓰이고 운영에는 영향이 없다.
  // 127.0.0.1은 E2E 서버(0.0.0.0에 띄우고 127.0.0.1로 접속, playwright.config.ts 참고)용이다.
  allowedDevOrigins: ["10.*.*.*", "192.168.*.*", "127.0.0.1"],
  experimental: {
    // 기본값('security')이면 next dev가 AGENTS.md에 업그레이드 알림을 따르라는 지시를 쓴다.
    // 워크트리마다 에이전트가 함께 돌아서, 요청하지 않은 업그레이드를 각자 시작하지 않게 끈다.
    agentUpgrade: false,
    // 루트 레이아웃이 app/[locale] 아래라 맞는 경로가 없는 주소의 404를 app/global-not-found.tsx로 그린다.
    globalNotFound: true,
  },
  images: {
    // /api/uploads 경로의 이미지를 _next/image 최적화에서 허용
    remotePatterns: [
      {
        protocol: "https",
        hostname: "imagen.nemokoala.com",
        pathname: "/api/uploads/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        pathname: "/api/uploads/**",
      },
    ],
  },
};

// Sentry 빌드 설정. `next build`에서만 동작하고 `next dev`에는 영향이 없다.
// 빌드할 때 SENTRY_AUTH_TOKEN이 있으면 소스맵을 Sentry에 올려 운영 오류의 스택을 원본 코드 줄로 보여 준다.
// 토큰이 없으면 올리지 않고 빌드는 그대로 끝난다.
export default withSentryConfig(withNextIntl(nextConfig), {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  // 업로드 로그는 배포 워크플로(CI=true)에서만 보인다.
  silent: !process.env.CI,
  // 빌드 정보를 Sentry에 보내지 않는다.
  telemetry: false,
  sourcemaps: {
    // 브라우저용 소스맵은 올린 뒤 빌드 결과에서 지운다. 남아 있으면 .next/static으로 원본 코드가 공개된다.
    // 토큰이 없어 올리지 못한 빌드에서도 지우도록 명시한다.
    delete: true,
  },
});
