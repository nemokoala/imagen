import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

// 소셜 로그인 콜백 라우트는 로그인 쿠키를 구운 뒤 `/auth/<provider>/callback?<provider>_login=success`로 보낸다.
// 실제 카카오·Google은 부를 수 없으므로, 비밀번호로 로그인해 쿠키를 만든 뒤 그 화면부터 확인한다.
for (const { provider, successText } of [
  { provider: "kakao", successText: "카카오 로그인이 완료되었습니다!" },
  { provider: "google", successText: "Google 로그인이 완료되었습니다!" },
]) {
  test(`${provider} 콜백 화면은 사용자 정보를 받아 홈으로 보낸다`, async ({
    page,
  }) => {
    const password = "e2e-password-1234";
    const user = await createVerifiedUser(password);
    await openLoginPage(page);
    await submitLogin(page, user.email, password);
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

    await page.goto(`/ko/auth/${provider}/callback?${provider}_login=success`);

    await expect(page.getByText(successText)).toBeVisible();
    // 콜백 화면은 /로 보내고, proxy.ts가 로그인한 사용자를 갤러리로 넘긴다.
    await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  });
}

// E2E 서버에는 GOOGLE_* 값이 없다(e2e/env.ts). 버튼이 시작 라우트로 가고, 설정이 없으면
// JSON 오류 대신 로그인 화면으로 돌아와 안내하는지 본다.
test("Google 버튼은 시작 라우트로 가고, 설정이 없으면 로그인 화면에서 안내한다", async ({
  page,
}) => {
  await openLoginPage(page);

  await page.getByRole("button", { name: "Google 계정으로 로그인" }).click();

  await expect(
    page.getByText("Google 로그인 설정이 완료되지 않았습니다."),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/ko\/auth\/login\?error=/);
});
