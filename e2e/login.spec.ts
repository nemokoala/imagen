import type { Page } from "@playwright/test";
import { E2E_BASE_URL } from "./env";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

/**
 * 로그인 페이지를 열고 첫 요청들이 끝날 때까지 기다린다.
 * AuthProvider가 마운트될 때 hasCookie 서버 액션을 부르는데, 그 액션이 끝나기 전에 로그인하면
 * Next 라우터가 로그인 뒤 router.push를 버린다. dev 서버는 액션을 처음 컴파일하느라 1초 넘게 걸린다.
 */
async function openLoginPage(page: Page) {
  await page.goto("/auth/login", { waitUntil: "networkidle" });
}

async function submitLogin(page: Page, email: string, password: string) {
  await page.getByLabel("이메일").fill(email);
  // 비밀번호 칸 옆 보기 버튼의 이름("비밀번호 보기")과 겹치지 않게 정확히 찾는다.
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
}

// 계정이 imagen_e2e에만 있으므로, 로그인에 성공하면 서버가 테스트 DB를 보고 있다는 확인도 된다.
test("테스트 DB에 만든 계정으로 로그인하면 갤러리로 이동한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);

  await openLoginPage(page);
  await submitLogin(page, user.email, password);

  await expect(page.getByText("로그인이 완료되었습니다")).toBeVisible();
  // 폼은 /로 보내고, proxy.ts가 로그인한 사용자를 갤러리로 넘긴다.
  await expect(page).toHaveURL(`${E2E_BASE_URL}/explore`);
});

test("비밀번호가 틀리면 오류를 보여준다", async ({ page }) => {
  const user = await createVerifiedUser("e2e-password-1234");

  await openLoginPage(page);
  await submitLogin(page, user.email, "wrong-password");

  // 같은 문구가 토스트에도 뜨므로 폼 안의 경고 상자로 좁힌다.
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "비밀번호가 일치하지 않습니다." }),
  ).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/auth/login`);
});
