import type { Page } from "@playwright/test";
import { PUSH_PROMPT_DISMISSED_AT_KEY } from "@/constants/notification.constants";
import { Model } from "@/types/model.interfaces";
import type { ImageJob } from "@/types/imageJob.interfaces";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 웹 푸시 권한은 페이지가 뜰 때 묻지 않고, 로컬 모델 작업을 접수한 직후 앱 안 토스트로 먼저 묻는다.
 * 브라우저 권한 창은 띄울 수 없으므로 Notification을 바꿔 끼워 권한은 "default"로 두고 요청 횟수만 센다.
 * 접수 API는 가짜 202로 받아 DB에 작업을 만들지 않는다(워커가 꺼져 있어도 남은 행이 다른 테스트에 섞이지 않게).
 */

const PROMPT_TITLE = "생성이 끝나면 알려드릴까요?";

test.beforeEach(async ({ context }) => {
  await context.addInitScript(() => {
    const w = window as unknown as { __permissionRequests: number };
    w.__permissionRequests = 0;
    Object.defineProperty(Notification, "permission", {
      configurable: true,
      get: () => "default",
    });
    Notification.requestPermission = () => {
      w.__permissionRequests += 1;
      return Promise.resolve("default" as NotificationPermission);
    };
  });
});

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

function permissionRequests(page: Page) {
  return page.evaluate(
    () =>
      (window as unknown as { __permissionRequests: number })
        .__permissionRequests,
  );
}

function fakeJob(model: Model, waitingForServer: boolean): ImageJob {
  const now = Date.now();
  return {
    id: 990_001,
    kind: "GENERATE",
    model,
    prompt: "e2e",
    enhancePrompt: false,
    enhancedPrompt: null,
    ratio: "1:1" as ImageJob["ratio"],
    status: "PENDING",
    creditCost: 0,
    progress: null,
    error: null,
    position: null,
    waitingForServer,
    image: null,
    createdAt: new Date(now).toISOString(),
    finishedAt: null,
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
  };
}

async function login(page: Page) {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  return user;
}

/** 로그인한 사용자 본인의 이미지를 만든다. 본인 이미지라 댓글을 달아도 알림 행이 생기지 않는다. */
async function createOwnImage(userId: number) {
  return e2ePrisma.generatedImage.create({
    data: {
      userId,
      prompt: "e2e 댓글용 이미지",
      imageUrl: "/api/uploads/images/e2e-missing.png",
      model: Model.Z_IMAGE,
    },
  });
}

async function loginAndOpenGenerate(page: Page, job: ImageJob) {
  await login(page);

  await page.route("**/api/generate-image", (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({ success: true, job }),
    }),
  );
  // 카테고리를 고르지 않으면 추천 API를 먼저 부른다. 외부 호출 없이 빈 추천을 돌려준다.
  await page.route("**/api/categories/suggest", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: [] }),
    }),
  );

  await page.goto("/generate", { waitUntil: "networkidle" });
}

async function submitGenerate(page: Page) {
  await page.getByPlaceholder(/원하는 이미지를 자세히/).fill("e2e 고양이");
  const enqueued = page.waitForResponse("**/api/generate-image");
  await page.getByRole("button", { name: /이미지 생성|대기열에 추가/ }).click();
  await enqueued;
}

test("비로그인으로 처음 들어오면 권한을 묻지 않고 토큰도 등록하지 않는다", async ({
  page,
}) => {
  const fcmRequests: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname === "/api/fcm") {
      fcmRequests.push(request.url());
    }
  });

  await page.goto("/", { waitUntil: "networkidle" });

  expect(await permissionRequests(page)).toBe(0);
  expect(fcmRequests).toEqual([]);
});

test("로컬 모델을 접수하면 안내를 띄우고, [나중에]를 누르면 다시 묻지 않는다", async ({
  page,
}) => {
  await loginAndOpenGenerate(page, fakeJob(Model.Z_IMAGE, true));

  await submitGenerate(page);
  await expect(page.getByText(PROMPT_TITLE)).toBeVisible();
  // 안내만 띄우고 브라우저 권한 창은 아직 띄우지 않는다.
  expect(await permissionRequests(page)).toBe(0);

  await page.getByRole("button", { name: "나중에" }).click();
  await expect(page.getByText(PROMPT_TITLE)).toHaveCount(0);
  const dismissedAt = await page.evaluate(
    (key) => localStorage.getItem(key),
    PUSH_PROMPT_DISMISSED_AT_KEY,
  );
  expect(Number(dismissedAt)).toBeGreaterThan(0);

  // 7일 안에 다시 접수하면 대기열 안내만 뜨고 권한 안내는 뜨지 않는다.
  await submitGenerate(page);
  await expect(
    page.getByText("AI 서버가 꺼져 있어 대기열에 넣었어요").first(),
  ).toBeVisible();
  await expect(page.getByText(PROMPT_TITLE)).toHaveCount(0);
});

test("[알림 받기]를 누르면 그 클릭에서 브라우저 권한을 요청한다", async ({
  page,
}) => {
  await loginAndOpenGenerate(page, fakeJob(Model.QWEN_IMAGE_21, true));

  await submitGenerate(page);
  await page.getByRole("button", { name: "알림 받기" }).click();

  await expect.poll(() => permissionRequests(page)).toBe(1);
  // [나중에]가 아니므로 거절 시각을 남기지 않는다.
  const dismissedAt = await page.evaluate(
    (key) => localStorage.getItem(key),
    PUSH_PROMPT_DISMISSED_AT_KEY,
  );
  expect(dismissedAt).toBeNull();
});

test("클라우드 모델을 접수하면 묻지 않는다", async ({ page }) => {
  await loginAndOpenGenerate(page, fakeJob(Model.DALL_E_3, false));

  await submitGenerate(page);
  // 접수 응답을 처리해 작업을 따라가기 시작한 뒤(생성 중)에 본다. 안내는 같은 처리에서 띄운다.
  await expect(page.getByRole("button", { name: /생성 중/ })).toBeVisible();
  await expect(page.getByText("브라우저 알림을 켜 둘까요?")).toHaveCount(0);
  await expect(page.getByText(PROMPT_TITLE)).toHaveCount(0);
  expect(await permissionRequests(page)).toBe(0);
});

test("최상위 댓글을 달면 답글 알림을 켤지 묻는다", async ({ page }) => {
  const user = await login(page);
  const image = await createOwnImage(user.id);
  await page.goto(`/image/${image.id}`, { waitUntil: "networkidle" });

  await page.getByLabel("댓글 입력").fill("e2e 댓글");
  const posted = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/images/${image.id}/comments`) &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "등록" }).click();
  expect((await posted).ok()).toBe(true);

  await expect(page.getByText("답글이 달리면 알려드릴까요?")).toBeVisible();
  expect(await permissionRequests(page)).toBe(0);
});

test("답글을 달 때는 묻지 않는다", async ({ page }) => {
  const user = await login(page);
  const image = await createOwnImage(user.id);
  await e2ePrisma.imageComment.create({
    data: { userId: user.id, imageId: image.id, content: "e2e 부모 댓글" },
  });
  await page.goto(`/image/${image.id}`, { waitUntil: "networkidle" });

  await page.getByRole("button", { name: "답글", exact: true }).click();
  await page.getByPlaceholder("답글을 입력하세요...").fill("e2e 답글");
  const posted = page.waitForResponse(
    (response) =>
      response.url().endsWith(`/api/images/${image.id}/comments`) &&
      response.request().method() === "POST",
  );
  await page.getByRole("button", { name: "작성" }).click();
  expect((await posted).ok()).toBe(true);

  // 답글이 목록에 그려진 뒤(성공 처리가 끝난 뒤)에 본다.
  await expect(page.getByText("e2e 답글")).toBeVisible();
  await expect(page.getByText("답글이 달리면 알려드릴까요?")).toHaveCount(0);
});
