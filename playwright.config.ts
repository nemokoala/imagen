import { defineConfig, devices } from "@playwright/test";
import { E2E_BASE_URL, E2E_PORT, e2eServerEnv } from "./e2e/env";

/**
 * E2E는 imagen_e2e DB를 보는 next dev를 3100번 포트에 따로 띄워 실행한다.
 * Next 16은 같은 폴더에서 next dev를 두 개 띄우지 못하게 잠그므로(.next/dev/lock),
 * 개발 서버(npm run local-dev)를 끈 뒤에 돌린다.
 */
export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  // 테스트 DB와 서버 하나를 함께 쓴다.
  workers: 1,
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  // 첫 페이지는 dev 서버가 컴파일하느라 느리다.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: E2E_BASE_URL,
    locale: "ko-KR",
    timezoneId: "Asia/Seoul",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // 브라우저는 127.0.0.1로 접속하지만(baseURL) 서버는 0.0.0.0에 띄운다. --hostname 127.0.0.1이면 Next가
    // 프록시의 request.url은 localhost로, 라우터의 기준 주소는 127.0.0.1로 만들어 둘이 어긋난다.
    // 그러면 언어 처리(next-intl)가 /explore를 /ko/explore로 바꾸는 rewrite를 다른 호스트로 보고
    // 프록시를 다시 거쳐, 기본 언어 접두사(/ko)를 떼는 이동과 맞물려 무한 이동이 된다.
    command: `npx next dev --port ${E2E_PORT} --hostname 0.0.0.0`,
    // globalSetup보다 먼저 뜨므로 DB를 쓰지 않는 주소로 준비를 확인한다.
    url: `${E2E_BASE_URL}/robots.txt`,
    // 환경 변수를 모르는 서버(개발 서버 등)에 붙지 않는다.
    reuseExistingServer: false,
    timeout: 180_000,
    env: e2eServerEnv(),
    stdout: "ignore",
    stderr: "pipe",
  },
});
