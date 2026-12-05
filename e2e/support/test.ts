import { test as base, expect } from "@playwright/test";
import { E2E_BASE_URL } from "../env";

const APP_ORIGIN = new URL(E2E_BASE_URL).origin;

/**
 * 모든 E2E 테스트는 이 test를 쓴다.
 * 브라우저 쪽 코드는 Firebase·Google Analytics에 실제 측정 ID로 요청을 보내므로,
 * 테스트 서버(127.0.0.1:3100) 밖으로 나가는 요청은 모두 끊는다.
 */
export const test = base.extend<{ blockExternalRequests: void }>({
  blockExternalRequests: [
    // 두 번째 인자 이름을 use로 두면 react-hooks/rules-of-hooks가 훅 호출로 오인한다.
    async ({ context }, run) => {
      await context.route(
        (url) => url.origin !== APP_ORIGIN,
        (route) => route.abort(),
      );
      await run();
    },
    { auto: true },
  ],
});

export { expect };
