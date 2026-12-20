import type { Page } from "@playwright/test";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

const PASSWORD = "e2e-password-1234";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

async function loginAndOpenSettings(page: Page) {
  const user = await createVerifiedUser(PASSWORD);
  await openLoginPage(page);
  await submitLogin(page, user.email, PASSWORD);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.goto("/profile");
  await page
    .getByRole("navigation", { name: "프로필 메뉴" })
    .getByRole("link", { name: "설정" })
    .click();
  await expect(page).toHaveURL(/\/ko\/profile\?tab=settings$/);
}

// 로그인하면 언어·테마는 헤더가 아니라 프로필 설정에서 바꾼다.
test("로그인하면 헤더에 언어·테마 버튼이 없고, 프로필 설정에서 바꾼 언어가 다음 방문에도 유지된다", async ({
  page,
}) => {
  await loginAndOpenSettings(page);

  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "언어" })).toHaveCount(0);
  await expect(header.getByRole("button", { name: "테마 전환" })).toHaveCount(
    0,
  );

  await page
    .getByRole("group", { name: "언어" })
    .getByRole("radio", { name: "English" })
    .click();

  // 같은 설정 화면의 영어 주소로 간다.
  await expect(page).toHaveURL(`${E2E_BASE_URL}/en/profile?tab=settings`);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(
    page.getByRole("group", { name: "Language" }).getByRole("radio", {
      name: "English",
    }),
  ).toHaveAttribute("aria-checked", "true");
  // 브라우저는 한국어지만 고른 언어(NEXT_LOCALE 쿠키)가 우선한다.
  await page.goto("/explore", { waitUntil: "networkidle" });
  await expect(page).toHaveURL(`${E2E_BASE_URL}/en/explore`);
});

test("프로필 설정에서 고른 테마가 바로 적용되고 새로고침해도 유지된다", async ({
  page,
}) => {
  await loginAndOpenSettings(page);
  const theme = page.getByRole("group", { name: "화면 테마" });

  await theme.getByRole("radio", { name: "다크" }).click();
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);

  await page.reload();
  await expect(
    page
      .getByRole("group", { name: "화면 테마" })
      .getByRole("radio", { name: "다크" }),
  ).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("html")).toHaveClass(/\bdark\b/);

  await page
    .getByRole("group", { name: "화면 테마" })
    .getByRole("radio", { name: "라이트" })
    .click();
  await expect(page.locator("html")).not.toHaveClass(/\bdark\b/);
});

test("프로필 메뉴의 로그아웃으로 나가면 랜딩으로 가고 헤더에 로그인이 보인다", async ({
  page,
}) => {
  await loginAndOpenSettings(page);

  await page.getByRole("button", { name: "로그아웃" }).click();

  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko`);
  await expect(
    page.getByRole("banner").getByRole("link", { name: "로그인" }),
  ).toBeVisible();
  // 비로그인 사용자는 프로필 설정에 갈 수 없어 헤더에서 언어를 바꾼다.
  await expect(
    page.getByRole("banner").getByRole("button", { name: "언어" }),
  ).toBeVisible();
});

// lg(1024px)보다 좁으면 메뉴가 내용 위의 가로 줄이 되고, 로그아웃은 상단 카드로 옮겨 간다.
test.describe("좁은 화면", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("설정을 바로 열면 가로 메뉴에서 설정이 흐림 밖에 보이고, 카드의 로그아웃으로 나간다", async ({
    page,
  }) => {
    const user = await createVerifiedUser(PASSWORD);
    await openLoginPage(page);
    await submitLogin(page, user.email, PASSWORD);
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

    await page.goto("/profile?tab=settings");
    await expect(page.getByRole("group", { name: "화면 테마" })).toBeVisible();
    const settings = page
      .getByRole("navigation", { name: "프로필 메뉴" })
      .getByRole("link", { name: "설정" });
    await expect(settings).toHaveAttribute("aria-current", "page");
    // 가로 줄 끝 40px은 흐리게 처리한다. 열린 항목은 그 안쪽까지 들어와야 한다.
    await expect
      .poll(async () => (await settings.boundingBox())?.x ?? Infinity)
      .toBeLessThan(390);
    const box = await settings.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(390 - 40);

    await page.getByRole("button", { name: "로그아웃" }).click();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko`);
  });
});
