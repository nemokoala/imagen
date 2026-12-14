import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";
test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});
test("프롬프트 보정 정보 아이콘은 호버로 열고 닫아도 입력 중인 프롬프트의 커서를 빼앗지 않는다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await page.waitForURL("**/explore");
  await page.goto("/ko/generate", { waitUntil: "networkidle" });
  const prompt = page.getByPlaceholder(/원하는 이미지를 자세히/);
  const info = page.getByRole("button", { name: "프롬프트 보정 설명" }).first();
  const hint = page.getByText("AI가 프롬프트를 자세한");
  // 1) 입력 중 아이콘 위를 지나가도 커서가 입력창에 남는다
  await prompt.click();
  await prompt.pressSequentially("고양이");
  await info.hover();
  await expect(hint).toBeVisible();
  await page.mouse.move(900, 600);
  await expect(hint).toBeHidden();
  await expect(prompt).toBeFocused();
  await page.keyboard.type(" 라면");
  await expect(prompt).toHaveValue("고양이 라면");
  // 2) 호버로 연 뒤 Esc로 닫고, 같은 호버 중 클릭하면 다시 열린다
  await info.hover();
  await expect(hint).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(hint).toBeHidden();
  await info.click();
  await expect(hint).toBeVisible();
  // 3) 마우스로 클릭해도 닫히지 않고, 벗어나면 닫힌다
  await info.click();
  await expect(hint).toBeVisible();
  await page.mouse.move(900, 600);
  await expect(hint).toBeHidden();
  // 4) 키보드로 열고 Esc로 닫으면 포커스가 아이콘으로 돌아온다
  await info.focus();
  await page.keyboard.press("Enter");
  await expect(hint).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(hint).toBeHidden();
  await expect(info).toBeFocused();
});
