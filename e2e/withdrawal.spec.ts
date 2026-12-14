import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

test("프로필 수정에서 탈퇴하면 홈으로 나가고 같은 계정으로 다시 로그인할 수 없다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);

  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

  await page.goto("/profile");
  await page.getByRole("button", { name: "프로필 수정" }).click();
  await page.getByRole("button", { name: "회원 탈퇴" }).click();

  const dialog = page.getByRole("dialog", { name: "회원 탈퇴" });
  const submit = dialog.getByRole("button", { name: "탈퇴하기" });
  // 확인란과 비밀번호를 모두 채우기 전에는 누를 수 없다.
  await expect(submit).toBeDisabled();
  await dialog.getByLabel("비밀번호").fill(password);
  await dialog.getByLabel("위 내용을 확인했으며 탈퇴합니다.").check();
  await submit.click();

  await expect(page.getByText("탈퇴가 완료되었습니다")).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko`);

  const after = await e2ePrisma.user.findUniqueOrThrow({
    where: { id: user.id },
  });
  expect(after.deletedAt).not.toBeNull();

  // 이메일을 비웠으므로 같은 주소로는 로그인할 수 없다(다시 가입은 할 수 있다).
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(
    page
      .getByRole("alert")
      .filter({ hasText: "이메일 또는 비밀번호가 올바르지 않습니다." }),
  ).toBeVisible();
});

test("비밀번호가 틀리면 탈퇴하지 않고 오류를 보여준다", async ({ page }) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);

  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

  await page.goto("/profile");
  await page.getByRole("button", { name: "프로필 수정" }).click();
  await page.getByRole("button", { name: "회원 탈퇴" }).click();

  const dialog = page.getByRole("dialog", { name: "회원 탈퇴" });
  await dialog.getByLabel("비밀번호").fill("wrong-password");
  await dialog.getByLabel("위 내용을 확인했으며 탈퇴합니다.").check();
  await dialog.getByRole("button", { name: "탈퇴하기" }).click();

  await expect(
    dialog
      .getByRole("alert")
      .filter({ hasText: "비밀번호가 일치하지 않습니다." }),
  ).toBeVisible();
  const after = await e2ePrisma.user.findUniqueOrThrow({
    where: { id: user.id },
  });
  expect(after.deletedAt).toBeNull();
});
