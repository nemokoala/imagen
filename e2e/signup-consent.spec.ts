import jwt from "jsonwebtoken";
import type { BrowserContext } from "@playwright/test";
import {
  SOCIAL_SIGNUP_COOKIE,
  SOCIAL_SIGNUP_COOKIE_PATH,
  SOCIAL_SIGNUP_TOKEN_TYPE,
} from "@/constants/auth.constants";
import { LEGAL_OPERATOR, LEGAL_VERSION } from "@/constants/legal.constants";
import { E2E_BASE_URL, e2eServerEnv } from "./env";
import { e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

const HOST = new URL(E2E_BASE_URL).hostname;

/**
 * 소셜 콜백(socialSignupService.hold)이 굽는 가입 대기 쿠키를 그대로 만든다.
 * 카카오·Google OAuth는 테스트에서 거칠 수 없어 동의 화면부터 확인한다.
 */
async function holdSocialSignup(
  context: BrowserContext,
  profile: {
    provider: "kakao" | "google";
    providerId: string;
    email: string;
    name: string | null;
  },
) {
  const token = jwt.sign(
    { type: SOCIAL_SIGNUP_TOKEN_TYPE, ...profile, profileImageUrl: null },
    e2eServerEnv().JWT_SECRET,
    { expiresIn: 600 },
  );
  await context.addCookies([
    {
      name: SOCIAL_SIGNUP_COOKIE,
      value: token,
      domain: HOST,
      path: SOCIAL_SIGNUP_COOKIE_PATH,
      httpOnly: true,
      sameSite: "Lax",
    },
  ]);
}

test("가입 폼을 채우면 약관 동의 모달이 뜨고, 필수 항목에 동의해야 동의 값과 함께 가입을 보낸다", async ({
  page,
}) => {
  // 가입 API는 인증 메일을 보내므로(테스트 서버에는 메일 설정이 없다) 요청 본문만 받아 두고 성공으로 돌려준다.
  // 서버가 동의 값을 검사·저장하는지는 authService.db.test.ts가 본다.
  const registerBodies: unknown[] = [];
  await page.route("**/api/auth/register", async (route) => {
    registerBodies.push(route.request().postDataJSON());
    await route.fulfill({
      status: 201,
      json: { email: "consent-e2e@example.test" },
    });
  });

  await page.goto("/auth/register", { waitUntil: "networkidle" });
  // 약관은 모달에서 받으므로 폼에는 동의 항목이 없다.
  await expect(page.getByRole("checkbox")).toHaveCount(0);

  await page.getByLabel("닉네임").fill("consent-e2e");
  await page.getByLabel("이메일").fill("consent-e2e@example.test");
  await page.getByLabel("비밀번호", { exact: true }).fill("Consent1234");
  await page.getByLabel("비밀번호 확인").fill("Consent1234");
  await page.getByRole("button", { name: "회원가입", exact: true }).click();

  const dialog = page.getByRole("dialog", { name: "약관 동의" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "동의하고 가입하기" }).click();
  await expect(
    dialog.getByText("필수 항목에 모두 동의해주세요."),
  ).toBeVisible();
  expect(registerBodies).toEqual([]);

  // 개인정보 수집·이용 요약은 펼쳐야 보인다.
  await dialog.getByRole("button", { name: "내용 보기" }).click();
  await expect(
    dialog.getByText("회원 탈퇴 시까지.", { exact: false }),
  ).toBeVisible();

  await dialog.getByRole("checkbox", { name: "전체 동의" }).click();
  for (const name of [
    /만 14세 이상입니다/,
    /이용약관 동의/,
    /개인정보 수집·이용 동의/,
    /서비스 안내 메일 수신 동의/,
  ]) {
    await expect(dialog.getByRole("checkbox", { name })).toBeChecked();
  }
  await expect(dialog.getByText("필수 항목에 모두 동의해주세요.")).toBeHidden();

  await dialog.getByRole("button", { name: "동의하고 가입하기" }).click();
  await expect(page).toHaveURL(/\/ko\/auth\/verify-email/);
  expect(registerBodies).toEqual([
    {
      nickname: "consent-e2e",
      email: "consent-e2e@example.test",
      password: "Consent1234",
      consent: {
        ageConfirmed: true,
        termsAgreed: true,
        privacyAgreed: true,
        emailNotice: true,
      },
    },
  ]);
});

test("카카오로 처음 들어온 사람은 약관에 동의해야 계정이 생기고 바로 로그인된다", async ({
  page,
  context,
}) => {
  const kakaoId = `${Date.now()}`;
  const email = `kakao-${kakaoId}@example.test`;
  await holdSocialSignup(context, {
    provider: "kakao",
    providerId: kakaoId,
    email,
    name: `카카오-${kakaoId}`,
  });

  await page.goto("/auth/social/consent", { waitUntil: "networkidle" });
  await expect(
    page.getByText(`카카오-${kakaoId}님, 카카오 계정으로 가입하려면`),
  ).toBeVisible();

  await page.getByRole("button", { name: "동의하고 시작하기" }).click();
  await expect(page.getByText("필수 항목에 모두 동의해주세요.")).toBeVisible();
  expect(await e2ePrisma.user.count({ where: { kakaoId } })).toBe(0);

  await page.getByRole("checkbox", { name: "전체 동의" }).click();
  await page.getByRole("button", { name: "동의하고 시작하기" }).click();

  await expect(page.getByText("가입이 완료되었습니다")).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

  const user = await e2ePrisma.user.findUniqueOrThrow({ where: { kakaoId } });
  expect(user).toMatchObject({
    email,
    provider: "kakao",
    termsVersion: LEGAL_VERSION,
  });
  expect(user.termsAgreedAt).not.toBeNull();
  expect(user.emailNoticeAgreedAt).not.toBeNull();
});

test("Google로 처음 들어온 사람도 약관 동의를 거쳐 가입하고, 필수만 고르면 안내 메일은 받지 않는다", async ({
  page,
  context,
}) => {
  const googleId = `1101694844${Date.now()}`;
  const email = `google-${googleId}@example.test`;
  // 이름이 없는 Google 계정이다. 화면은 이름 없이 묻고 닉네임은 구글_<sub>이 된다.
  await holdSocialSignup(context, {
    provider: "google",
    providerId: googleId,
    email,
    name: null,
  });

  await page.goto("/auth/social/consent", { waitUntil: "networkidle" });
  await expect(
    page.getByText("Google 계정으로 가입하려면 약관에 동의해주세요."),
  ).toBeVisible();

  for (const name of [
    /만 14세 이상입니다/,
    /이용약관 동의/,
    /개인정보 수집·이용 동의/,
  ]) {
    await page.getByRole("checkbox", { name }).click();
  }
  await page.getByRole("button", { name: "동의하고 시작하기" }).click();

  await expect(page.getByText("가입이 완료되었습니다")).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

  const user = await e2ePrisma.user.findUniqueOrThrow({ where: { googleId } });
  expect(user).toMatchObject({
    email,
    nickname: `구글_${googleId}`,
    provider: "google",
    kakaoId: null,
    termsVersion: LEGAL_VERSION,
    emailNoticeAgreedAt: null,
  });
  expect(user.termsAgreedAt).not.toBeNull();
});

test("가입을 기다리는 소셜 계정이 없으면 다시 시작하라고 알리고, 여는 동안 서버 액션을 부르지 않는다", async ({
  page,
}) => {
  const actionRequests: string[] = [];
  page.on("request", (request) => {
    if (request.headers()["next-action"]) actionRequests.push(request.url());
  });

  await page.goto("/auth/social/consent", { waitUntil: "networkidle" });

  await expect(page.getByText("가입 정보를 찾을 수 없습니다")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "카카오로 시작하기" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Google 계정으로 계속하기" }),
  ).toBeVisible();
  expect(actionRequests).toEqual([]);
});

test("이용약관과 개인정보 처리방침은 로그인 없이 언어별로 열린다", async ({
  page,
}) => {
  await page.goto("/ko/terms");
  await expect(
    page.getByRole("heading", { level: 1, name: "이용약관" }),
  ).toBeVisible();

  await page.goto("/en/privacy");
  await expect(
    page.getByRole("heading", { level: 1, name: "Privacy Policy" }),
  ).toBeVisible();

  // 열람·삭제 요구를 받는 보호책임자 연락처가 두 언어 처리방침에 보인다.
  for (const path of ["/ko/privacy", "/en/privacy"]) {
    await page.goto(path);
    await expect(
      page.getByRole("link", { name: LEGAL_OPERATOR.contactEmail }),
    ).toHaveAttribute("href", `mailto:${LEGAL_OPERATOR.contactEmail}`);
  }
});
