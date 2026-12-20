import type { Page } from "@playwright/test";
import { Model } from "@/types/model.interfaces";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 이미지 상세의 좋아요는 댓글 머리 줄에 있다.
 * 처리 중에 버튼을 disabled로 막으면 키보드 포커스가 페이지 처음으로 빠져 다시 누를 수 없었다.
 */

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

async function createImage(userId: number) {
  return e2ePrisma.generatedImage.create({
    data: {
      userId,
      prompt: "e2e 좋아요용 이미지",
      imageUrl: "/api/uploads/images/e2e-missing.png",
      model: Model.Z_IMAGE,
    },
  });
}

function likeButton(page: Page) {
  return page.getByRole("button", { name: /^좋아요/ });
}

test("키보드로 좋아요를 누르고 포커스를 잃지 않은 채 다시 눌러 취소한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  const image = await createImage(user.id);

  await page.goto(`/image/${image.id}`);
  const like = likeButton(page);
  await like.focus();

  await page.keyboard.press("Enter");
  await expect(like).toHaveAttribute("aria-pressed", "true");
  await expect(like).toContainText("1");
  await expect(like).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(like).toHaveAttribute("aria-pressed", "false");
  await expect(like).toContainText("0");
});

test("비로그인이면 좋아요를 누를 때 로그인 안내를 띄운다", async ({ page }) => {
  const owner = await createVerifiedUser("e2e-password-1234");
  const image = await createImage(owner.id);

  await page.goto(`/image/${image.id}`, { waitUntil: "networkidle" });
  await likeButton(page).click();

  await expect(page.getByText("로그인이 필요합니다.")).toBeVisible();
  await expect(likeButton(page)).toHaveAttribute("aria-pressed", "false");
});
