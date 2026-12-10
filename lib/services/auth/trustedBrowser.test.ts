import jwt from "jsonwebtoken";
import { describe, expect, test } from "vitest";
import { cookieStoreOf, newBrowser } from "@/test/fakeBrowser";
import { TRUSTED_BROWSER_COOKIE } from "@/constants/auth.constants";
import { trustedBrowser } from "./trustedBrowser";

// 요구: 쿠키 trustedBrowser, JWT { type: "trustedBrowser", userIds }(최근 순, 5개까지), 180일,
// httpOnly·sameSite lax·path /api. 검증에 실패한 값은 증거가 아니다.
const SECRET = process.env.JWT_SECRET as string;
const DAY_SECONDS = 24 * 60 * 60;

/** 이 브라우저의 쿠키가 증거로 인정하는 계정들. */
const provenAccounts = (store: ReturnType<typeof cookieStoreOf>) =>
  trustedBrowser.proofFrom(store)?.userIds ?? [];

function browserRemembering(...userIds: number[]) {
  const browser = newBrowser();
  const store = cookieStoreOf(browser);
  for (const id of userIds) trustedBrowser.remember(store, id);
  return { browser, store };
}

function browserWithCookie(value: string) {
  const store = cookieStoreOf(newBrowser());
  store.set(TRUSTED_BROWSER_COOKIE, value);
  return store;
}

describe("trustedBrowser — 기억한 계정", () => {
  test("쿠키가 없으면 증거가 없다", () => {
    expect(trustedBrowser.proofFrom(cookieStoreOf(newBrowser()))).toBeNull();
  });

  test("이 브라우저에서 기억한 계정만 증거가 된다", () => {
    const { store } = browserRemembering(11, 12);

    expect(provenAccounts(store)).toEqual(expect.arrayContaining([11, 12]));
    expect(provenAccounts(store)).not.toContain(13);
  });

  test("여섯 번째 계정을 기억하면 가장 오래전에 기억한 계정을 잊는다", () => {
    const { store } = browserRemembering(1, 2, 3, 4, 5, 6);

    expect([...provenAccounts(store)].sort()).toEqual([2, 3, 4, 5, 6]);
  });

  test("다시 기억한 계정은 최근 계정이 되어 밀려나지 않는다", () => {
    const { store } = browserRemembering(1, 2, 3, 4, 5, 1, 6);

    expect([...provenAccounts(store)].sort()).toEqual([1, 3, 4, 5, 6]);
  });
});

describe("trustedBrowser — 믿지 않는 쿠키 값", () => {
  const cases: [string, string][] = [
    // 액세스 토큰은 같은 키로 서명한다. type으로만 구분된다.
    ["액세스 토큰", jwt.sign({ userId: 21, type: "access" }, SECRET)],
    ["type만 다른 토큰", jwt.sign({ type: "access", userIds: [21] }, SECRET)],
    [
      "다른 키로 서명한 토큰",
      jwt.sign({ type: "trustedBrowser", userIds: [21] }, "other-secret"),
    ],
    [
      "만료된 토큰",
      jwt.sign({ type: "trustedBrowser", userIds: [21] }, SECRET, {
        expiresIn: -10,
      }),
    ],
    [
      "계정 목록이 배열이 아닌 토큰",
      jwt.sign({ type: "trustedBrowser", userIds: "21" }, SECRET),
    ],
    ["JWT가 아닌 값", "not-a-jwt"],
  ];

  test.each(cases)("%s이면 증거가 없다", (_, value) => {
    expect(trustedBrowser.proofFrom(browserWithCookie(value))).toBeNull();
  });

  test("내용을 고친 토큰이면 증거가 없다", () => {
    const { store } = browserRemembering(31);
    const [header, , signature] = (
      store.get(TRUSTED_BROWSER_COOKIE)?.value ?? ""
    ).split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ type: "trustedBrowser", userIds: [32] }),
    ).toString("base64url");

    expect(
      trustedBrowser.proofFrom(
        browserWithCookie(`${header}.${forgedPayload}.${signature}`),
      ),
    ).toBeNull();
  });

  test("믿지 않는 값이 있던 브라우저도 다음 로그인부터 기억한다", () => {
    const store = browserWithCookie("not-a-jwt");

    trustedBrowser.remember(store, 41);

    expect(provenAccounts(store)).toEqual([41]);
  });
});

describe("trustedBrowser — 쿠키 속성", () => {
  test("API 요청(/api)에만 싣고, 스크립트가 읽지 못하며, 180일 간다", () => {
    const { browser } = browserRemembering(51);
    const cookie = browser.jar.get(TRUSTED_BROWSER_COOKIE);

    expect(cookie?.options).toMatchObject({
      path: "/api",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 180 * DAY_SECONDS,
    });
    const { iat, exp } = jwt.decode(cookie?.value ?? "") as {
      iat: number;
      exp: number;
    };
    expect(exp - iat).toBe(180 * DAY_SECONDS);
  });
});
