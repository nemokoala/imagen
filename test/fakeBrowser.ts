/**
 * 테스트용 브라우저. next/headers의 cookies()를 "지금 브라우저의 쿠키 통"으로 바꿔,
 * 로그인·갱신이 구운 쿠키가 같은 브라우저의 다음 요청에 실려 가게 한다.
 * 쿠키 경로(path)는 따지지 않는다. 모든 쿠키가 모든 요청에 실린다.
 *
 *   vi.mock("next/headers", async () => {
 *     const { browsers } = await import("@/test/fakeBrowser");
 *     return { cookies: () => browsers.cookies() };
 *   });
 */

type StoredCookie = { value: string; options: Record<string, unknown> };

export type FakeBrowser = { readonly jar: Map<string, StoredCookie> };

/** cookies()가 돌려주는 저장소 중 서비스가 쓰는 부분. */
export function cookieStoreOf(browser: FakeBrowser) {
  return {
    get(name: string) {
      const cookie = browser.jar.get(name);
      return cookie && { name, value: cookie.value };
    },
    set(name: string, value: string, options: Record<string, unknown> = {}) {
      browser.jar.set(name, { value, options });
    },
    // Next의 cookies().delete처럼 이름이나 { name, path } 객체를 받는다. 경로는 따지지 않는다.
    delete(nameOrOptions: string | { name: string }) {
      browser.jar.delete(
        typeof nameOrOptions === "string" ? nameOrOptions : nameOrOptions.name,
      );
    },
  };
}

export const newBrowser = (): FakeBrowser => ({ jar: new Map() });

let current = newBrowser();

export const browsers = {
  /** 새 브라우저(빈 쿠키 통)를 열고, 이후 요청을 거기서 보낸다. */
  open(): FakeBrowser {
    current = newBrowser();
    return current;
  },
  /** 이후 요청을 이 브라우저에서 보낸다. */
  use(browser: FakeBrowser) {
    current = browser;
  },
  async cookies() {
    return cookieStoreOf(current);
  },
};
