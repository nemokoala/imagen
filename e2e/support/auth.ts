import type { Page } from "@playwright/test";

/**
 * 로그인 페이지를 열고 첫 요청들이 끝날 때까지 기다린다.
 * 예전에는 AuthProvider가 마운트될 때 서버 액션(hasCookie)을 불렀고, 그 액션이 끝나기 전에 로그인하면
 * Next 라우터가 로그인 뒤 router.push를 버렸다. 지금은 API로 묻지만(e2e/page-load.spec.ts),
 * 폼이 hydrate되기 전에 입력하지 않도록 그대로 기다린다.
 */
export async function openLoginPage(page: Page) {
  await page.goto("/auth/login", { waitUntil: "networkidle" });
}

export async function submitLogin(page: Page, email: string, password: string) {
  await page.getByLabel("이메일").fill(email);
  // 비밀번호 칸 옆 보기 버튼의 이름("비밀번호 보기")과 겹치지 않게 정확히 찾는다.
  await page.getByLabel("비밀번호", { exact: true }).fill(password);
  await page.getByRole("button", { name: "로그인", exact: true }).click();
}
