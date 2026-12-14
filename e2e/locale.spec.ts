import { E2E_BASE_URL } from "./env";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

// 모든 언어가 접두사를 단다(/ko, /en). 접두사 없는 주소는 쿠키·브라우저 언어로 보낸다(i18n/routing.ts).
test("한국어 브라우저로 접두사 없는 주소에 오면 /ko 주소로 보낸다", async ({
  page,
}) => {
  await page.goto("/auth/login?from=e2e", { waitUntil: "networkidle" });

  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/auth/login?from=e2e`);
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
});

test.describe("영어 브라우저", () => {
  test.use({ locale: "en-US" });

  test("접두사 없는 주소로 오면 영어 주소로 보내고 영어로 그린다", async ({
    page,
  }) => {
    await page.goto("/auth/login", { waitUntil: "networkidle" });

    await expect(page).toHaveURL(`${E2E_BASE_URL}/en/auth/login`);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("button", { name: "Log in", exact: true }),
    ).toBeVisible();
  });

  test("언어를 한국어로 바꾸면 검색 조건을 두고 같은 페이지로 가고, 다음 방문에도 유지한다", async ({
    page,
  }) => {
    await page.goto("/en/auth/login?from=e2e", { waitUntil: "networkidle" });

    await page.getByRole("button", { name: "Language" }).click();
    await page.getByRole("menuitemradio", { name: "한국어" }).click();

    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/auth/login?from=e2e`);
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    // 브라우저는 영어지만 고른 언어(NEXT_LOCALE 쿠키)가 우선한다.
    await page.goto("/explore", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  });

  test("영어 화면에서 로그인하면 영어 갤러리로 간다", async ({ page }) => {
    const password = "e2e-password-1234";
    const user = await createVerifiedUser(password);

    await page.goto("/en/auth/login", { waitUntil: "networkidle" });
    await page.getByLabel("Email").fill(user.email);
    await page.getByLabel("Password", { exact: true }).fill(password);
    await page.getByRole("button", { name: "Log in", exact: true }).click();

    // 폼은 /en으로 보내고, 프록시가 같은 언어 접두사로 갤러리에 넘긴다.
    await expect(page).toHaveURL(`${E2E_BASE_URL}/en/explore`);
  });

  test("로그인하지 않고 생성 페이지에 오면 영어 랜딩으로 보낸다", async ({
    page,
  }) => {
    await page.goto("/en/generate");

    await expect(page).toHaveURL(`${E2E_BASE_URL}/en?needLogin=true`);
  });
});

test("없는 주소는 404 상태와 그 언어의 안내를 돌려준다", async ({ page }) => {
  const ko = await page.goto("/e2e-no-such-page");
  expect(ko?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "페이지를 찾을 수 없습니다" }),
  ).toBeVisible();

  const en = await page.goto("/en/e2e-no-such-page");
  expect(en?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Page not found" }),
  ).toBeVisible();
});
