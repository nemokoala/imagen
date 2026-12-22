import type { Page } from "@playwright/test";
import { Model } from "@/types/model.interfaces";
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

// lg(1024px)보다 좁으면 본인 프로필은 메뉴 목록과 항목을 한 화면씩 보여 준다.
test.describe("좁은 화면", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  async function login(page: Page) {
    const user = await createVerifiedUser(PASSWORD);
    await openLoginPage(page);
    await submitLogin(page, user.email, PASSWORD);
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
    return user;
  }

  const menu = (page: Page) =>
    page.getByRole("navigation", { name: "프로필 메뉴" });
  const back = (page: Page) =>
    page.getByRole("region").getByRole("link", { name: "프로필", exact: true });

  async function addImage(userId: number, prompt: string) {
    await e2ePrisma.generatedImage.create({
      data: {
        userId,
        prompt,
        // 갤러리 카드가 실제로 그려지는지 보므로 있는 파일을 쓴다.
        imageUrl: "/icon.png",
        model: Model.Z_IMAGE,
      },
    });
  }

  test("메뉴 목록에서 이미지를 열면 카드가 보이고, 기기의 뒤로 가기와 프로필 버튼으로 메뉴에 돌아온다", async ({
    page,
  }) => {
    const user = await login(page);
    await addImage(user.id, "메뉴에서 연 이미지");

    await page.goto("/profile");
    const images = menu(page).getByRole("link", { name: /생성한 이미지/ });
    await expect(images).toContainText("1");
    // 메뉴만 있는 화면이다. 다섯 항목이 모두 화면 폭 안에 있다.
    const region = page.getByRole("region", { name: "생성한 이미지" });
    await expect(region).toHaveCount(0);
    for (const link of await menu(page).getByRole("link").all()) {
      const box = await link.boundingBox();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    }
    await expect(menu(page).getByRole("link")).toHaveCount(5);

    await images.click();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/profile?tab=images`);
    await expect(region).toBeFocused();
    await expect(
      region.getByRole("img", { name: /메뉴에서 연 이미지/ }),
    ).toBeVisible();
    await expect(menu(page)).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: user.nickname }),
    ).toHaveCount(0);

    await page.goBack();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/profile`);
    await expect(images).toBeFocused();

    // 프로필 버튼으로 여러 번 드나들어도 메뉴 기록이 쌓이지 않아, 한 번 뒤로 가면 프로필을 나간다.
    // 돌아오면 방금 보던 항목에 포커스가 있어 키보드로 이어서 고를 수 있다.
    for (const name of [/작성한 댓글/, /설정/]) {
      const item = menu(page).getByRole("link", { name });
      await item.click();
      await back(page).click();
      await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/profile`);
      await expect(item).toBeFocused();
    }
    await page.goBack();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  });

  test("항목으로 바로 들어와도 프로필 버튼으로 메뉴에 가고, 목록 끝의 로그아웃으로 나간다", async ({
    page,
  }) => {
    await login(page);

    await page.goto("/profile?tab=settings");
    await expect(page.getByRole("group", { name: "화면 테마" })).toBeVisible();
    await expect(menu(page)).toHaveCount(0);

    await back(page).click();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/profile`);
    await expect(menu(page)).toBeVisible();

    await page.getByRole("button", { name: "로그아웃" }).click();
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko`);
  });

  test("남의 프로필은 메뉴를 거치지 않고 이미지가 바로 보인다", async ({
    page,
  }) => {
    const author = await createVerifiedUser(PASSWORD);
    await addImage(author.id, "작가의 이미지");
    await login(page);

    await page.goto(`/profile/${author.id}`);
    await expect(
      page
        .getByRole("region", { name: "생성한 이미지" })
        .getByRole("img", { name: /작가의 이미지/ }),
    ).toBeVisible();
    await expect(menu(page).getByRole("link")).toHaveText([
      "생성한 이미지",
      "작성한 댓글",
    ]);
    await expect(back(page)).toHaveCount(0);
  });
});
