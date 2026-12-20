import type { Page } from "@playwright/test";
import { Model } from "@/types/model.interfaces";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 이미지 상세의 더보기(⋯) 메뉴: 프롬프트 복사와 이미지 삭제.
 * 삭제 확인 창을 메뉴 항목에서 바로 열면, 창을 닫을 때 포커스가 돌아갈 항목이 이미 사라져 페이지 처음으로 빠졌다.
 */

const PROMPT = "e2e 더보기 메뉴용 이미지";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

async function loginWithOwnImage(page: Page) {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  return e2ePrisma.generatedImage.create({
    data: {
      userId: user.id,
      prompt: PROMPT,
      // 실제 주소 모양(images/<사용자>/<파일>)이어야 삭제가 파일 경로를 만든다. 파일은 없어도 된다.
      imageUrl: `/api/uploads/images/${user.id}/e2e-missing.png`,
      model: Model.Z_IMAGE,
    },
  });
}

function moreButton(page: Page) {
  return page.getByRole("button", { name: "더보기" });
}

test("키보드로 삭제 확인 창을 열고 닫으면 포커스가 더보기 버튼으로 돌아온다", async ({
  page,
}) => {
  const image = await loginWithOwnImage(page);
  await page.goto(`/image/${image.id}`);

  await moreButton(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menu")).toBeVisible();
  // 열린 메뉴는 처음에 메뉴 자체나 첫 항목에 포커스가 있다. 아래로 두 번 가면 어느 쪽이든 마지막 항목(삭제)이다.
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("ArrowDown");
  await expect(
    page.getByRole("menuitem", { name: "이미지 삭제" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(moreButton(page)).toBeFocused();
});

test("마우스로 삭제 확인 창의 취소를 눌러도 포커스가 더보기 버튼으로 돌아오고, 확인하면 지운다", async ({
  page,
}) => {
  const image = await loginWithOwnImage(page);
  await page.goto(`/image/${image.id}`);

  await moreButton(page).click();
  await page.getByRole("menuitem", { name: "이미지 삭제" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "취소", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(moreButton(page)).toBeFocused();

  await moreButton(page).click();
  await page.getByRole("menuitem", { name: "이미지 삭제" }).click();
  await dialog.getByRole("button", { name: "삭제", exact: true }).click();
  await expect(page.getByText("이미지가 삭제되었습니다.")).toBeVisible();
  await expect
    .poll(() =>
      e2ePrisma.generatedImage.findUnique({ where: { id: image.id } }),
    )
    .toBeNull();
});

test("더보기의 프롬프트 복사는 프롬프트를 클립보드에 넣는다", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: E2E_BASE_URL,
  });
  const image = await loginWithOwnImage(page);
  await page.goto(`/image/${image.id}`);

  await moreButton(page).click();
  await page.getByRole("menuitem", { name: "프롬프트 복사" }).click();

  await expect(page.getByText("프롬프트를 복사했어요.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    PROMPT,
  );
});
