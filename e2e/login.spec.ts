import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

// 계정이 imagen_e2e에만 있으므로, 로그인에 성공하면 서버가 테스트 DB를 보고 있다는 확인도 된다.
test("테스트 DB에 만든 계정으로 로그인하면 갤러리로 이동한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);

  await openLoginPage(page);
  await submitLogin(page, user.email, password);

  await expect(page.getByText("로그인이 완료되었습니다")).toBeVisible();
  // 폼은 /ko로 보내고, proxy.ts가 로그인한 사용자를 같은 언어의 갤러리로 넘긴다.
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
});

test("비밀번호가 틀리면 오류를 보여준다", async ({ page }) => {
  const user = await createVerifiedUser("e2e-password-1234");

  await openLoginPage(page);
  await submitLogin(page, user.email, "wrong-password");

  // 같은 문구가 토스트에도 뜨므로 폼 안의 경고 상자로 좁힌다.
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "이메일 또는 비밀번호가 올바르지 않습니다." }),
  ).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/auth/login`);
});
