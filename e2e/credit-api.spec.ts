import type { Page } from "@playwright/test";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 크레딧 원장 API의 입력 검사와 권한. 화면을 거치지 않고 API를 바로 부른다.
 * 로그인은 화면으로 하고, 같은 브라우저 컨텍스트의 쿠키를 싣는 page.request로 부른다.
 */

const PASSWORD = "e2e-password-1234";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

async function login(page: Page, email: string) {
  await openLoginPage(page);
  await submitLogin(page, email, PASSWORD);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
}

async function createAdmin() {
  const admin = await createVerifiedUser(PASSWORD);
  return e2ePrisma.user.update({
    where: { id: admin.id },
    data: { role: "admin" },
  });
}

test("관리자 크레딧 API는 양의 정수가 아닌 사용자 번호를 400으로 거절하고 아무것도 바꾸지 않는다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);
  await login(page, admin.email);

  // parseInt로 읽으면 "12abc"가 12번 사용자가 된다.
  for (const bad of [`${user.id}abc`, `0${user.id}`, "0", "-1", "1.5"]) {
    const list = await page.request.get(
      `/api/admin/users/${bad}/credit-transactions`,
    );
    expect(list.status(), `GET ${bad}`).toBe(400);
    expect(await list.json()).toMatchObject({
      code: "INVALID_USER_ID",
      message: "유효하지 않은 사용자 ID입니다.",
    });

    const patch = await page.request.patch(`/api/admin/users/${bad}/credit`, {
      data: { credits: 5 },
    });
    expect(patch.status(), `PATCH ${bad}`).toBe(400);
    expect(await patch.json()).toMatchObject({ code: "INVALID_USER_ID" });
  }

  const after = await e2ePrisma.user.findUniqueOrThrow({
    where: { id: user.id },
  });
  expect(after.credits).toBe(100);
  expect(
    await e2ePrisma.creditTransaction.count({ where: { userId: user.id } }),
  ).toBe(0);

  // 올바른 번호는 그대로 받는다.
  const ok = await page.request.get(
    `/api/admin/users/${user.id}/credit-transactions`,
  );
  expect(ok.status()).toBe(200);
});
