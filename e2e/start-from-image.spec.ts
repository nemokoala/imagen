import { randomUUID } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import sharp from "sharp";
import { QWEN_EDIT_IMAGE_MODEL } from "@/constants/model.constants";
import { TRACKED_JOB_STORAGE_KEY } from "@/constants/image.constants";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob } from "@/types/imageJob.interfaces";
import { Model } from "@/types/model.interfaces";
import { E2E_BASE_URL, E2E_UPLOAD_PATH } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 이미지 상세에서 생성 페이지로 이미지 번호를 넘겨 시작한다.
 * - "이 설정으로 만들기"(/generate?remix=<번호>): 그 이미지의 프롬프트·모델·비율·카테고리를 생성 폼에 채운다.
 * - "편집하기"(/generate?edit=<번호>): 그 이미지를 받아 편집 탭의 원본으로 넣는다. 생성 결과에서도 바로 편집할 수 있다.
 * 생성은 하지 않는다. 편집 접수는 가짜 202로 받아 실린 파일만 본다.
 */

const REMIX_LINK = "이 설정으로 만들기";
const EDIT_LINK = "편집하기";
const REMIX_PROMPT = "노을 진 바닷가의 등대, 수채화";
// 편집 원본으로 받을 실제 이미지 파일을 두는 곳. 테스트 업로드 폴더 안이라 서버의 /api/uploads가 내준다.
const FIXTURE_DIR = "e2e-start-from-image";

test.afterAll(async () => {
  await rm(join(E2E_UPLOAD_PATH, "images", FIXTURE_DIR), {
    recursive: true,
    force: true,
  });
  await e2ePrisma.$disconnect();
});

/** 서버가 내주는 실제 PNG를 만든다. 편집 접수에 이 바이트가 그대로 실리는지 본다. */
async function createFixtureImage() {
  const fileName = `${randomUUID()}.png`;
  const dir = join(E2E_UPLOAD_PATH, "images", FIXTURE_DIR);
  await mkdir(dir, { recursive: true });
  const bytes = await sharp({
    create: {
      width: 64,
      height: 40,
      channels: 3,
      background: { r: 40, g: 90, b: 160 },
    },
  })
    .png()
    .toBuffer();
  await writeFile(join(dir, fileName), bytes);
  return {
    url: `/api/uploads/images/${FIXTURE_DIR}/${fileName}`,
    fileName,
    bytes,
  };
}

function fakeJob(overrides: Partial<ImageJob>): ImageJob {
  const now = Date.now();
  return {
    id: 990_201,
    kind: "GENERATE",
    model: Model.Z_IMAGE,
    prompt: "e2e",
    enhancePrompt: false,
    enhancedPrompt: null,
    ratio: ImageRatio.RATIO_1_1,
    status: "PENDING",
    creditCost: 0,
    progress: null,
    error: null,
    position: null,
    waitingForServer: false,
    image: null,
    createdAt: new Date(now).toISOString(),
    finishedAt: null,
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
    ...overrides,
  };
}

/** 편집 탭이 열리고 원본 칸에 이미지가 들어갔는지 본다. 미리보기 이미지는 원본이 있을 때만 그린다. */
async function expectEditSourceLoaded(page: Page) {
  await expect(page.getByRole("tab", { name: "이미지 편집" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("img", { name: "원본 이미지" })).toBeVisible();
}

async function login(page: Page) {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  return user;
}

/** 이름·slug가 겹치지 않는 카테고리 두 개를 만든다. */
async function createCategories() {
  const suffix = randomUUID().slice(0, 8);
  return Promise.all(
    ["풍경", "바다"].map((name, index) =>
      e2ePrisma.category.create({
        data: { name: `${name}-${suffix}`, slug: `e2e-${index}-${suffix}` },
      }),
    ),
  );
}

async function createImage(
  userId: number,
  data: {
    prompt: string;
    model: string;
    categoryIds?: number[];
    imageUrl?: string;
  },
) {
  return e2ePrisma.generatedImage.create({
    data: {
      userId,
      prompt: data.prompt,
      imageUrl: data.imageUrl ?? "/api/uploads/images/e2e-missing.png",
      model: data.model,
      ratio: ImageRatio.RATIO_16_9,
      size: "1280x720",
      categories: data.categoryIds
        ? { connect: data.categoryIds.map((id) => ({ id })) }
        : undefined,
    },
  });
}

/** 생성 폼이 리믹스한 이미지의 설정으로 채워졌는지 본다. */
async function expectRemixedForm(page: Page, categoryNames: string[]) {
  await expect(page.getByLabel("프롬프트", { exact: true })).toHaveValue(
    REMIX_PROMPT,
  );
  await expect(page.getByRole("radio", { name: "16:9" })).toHaveAttribute(
    "aria-checked",
    "true",
  );
  // E2E 서버는 AI 서버가 닫혀 있어 기본 모델이 클라우드 모델(DALL-E 3)이다. Z-Image가 보이면 원래 모델을 채운 것이다.
  await expect(page.getByRole("combobox")).toContainText("Z-Image");
  for (const name of categoryNames) {
    await expect(page.getByRole("button", { name })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }
}

test("상세에서 이 설정으로 만들기를 누르면 생성 폼을 채우고 주소에서 remix를 뗀다", async ({
  page,
}) => {
  const user = await login(page);
  const categories = await createCategories();
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
    categoryIds: categories.map((category) => category.id),
  });

  await page.goto(`/image/${image.id}`);
  await page.getByRole("link", { name: REMIX_LINK }).click();

  await expect(page.getByText("이미지 설정을 불러왔어요")).toBeVisible();
  await expectRemixedForm(
    page,
    categories.map((category) => category.name),
  );
  // 새로고침하면 다시 채워 사용자가 고친 프롬프트를 덮지 않게 주소에서 뗀다.
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);

  // 고친 뒤 상세로 돌아가 같은 이미지를 다시 고르면 또 채운다(한 번 채운 번호에 막히지 않는다).
  const promptInput = page.getByLabel("프롬프트", { exact: true });
  await promptInput.fill("고친 프롬프트");
  await page.goBack();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/image/${image.id}`);
  await page.getByRole("link", { name: REMIX_LINK }).click();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);
  await expect(promptInput).toHaveValue(REMIX_PROMPT);
});

test("비로그인이면 상세에 머물고 로그인 안내를 띄운다", async ({ page }) => {
  const owner = await createVerifiedUser("e2e-password-1234");
  const image = await createImage(owner.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
  });

  await page.goto(`/image/${image.id}`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: REMIX_LINK }).click();

  await expect(
    page.getByText("로그인하면 이 설정으로 만들 수 있어요."),
  ).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/image/${image.id}`);
});

test("편집 결과 이미지에는 이 설정으로 만들기가 없다", async ({ page }) => {
  const owner = await createVerifiedUser("e2e-password-1234");
  const image = await createImage(owner.id, {
    prompt: "<image1>의 하늘을 밤으로 바꿔줘",
    model: QWEN_EDIT_IMAGE_MODEL,
  });

  await page.goto(`/image/${image.id}`);
  // 버튼이 없음을 보기 전에 같은 줄의 다운로드 버튼으로 화면이 다 그려졌는지 확인한다.
  await expect(page.getByRole("button", { name: "다운로드" })).toBeVisible();
  await expect(page.getByRole("link", { name: REMIX_LINK })).toHaveCount(0);
});

test("없는 이미지 번호로 들어오면 불러오지 못했다고 알리고 폼을 비워 둔다", async ({
  page,
}) => {
  await login(page);

  await page.goto("/generate?remix=999999999");

  await expect(page.getByText("이미지 설정을 불러오지 못했어요")).toBeVisible();
  await expect(page.getByLabel("프롬프트", { exact: true })).toHaveValue("");
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);
});

test("따라가던 작업이 있으면 그 작업이 끝난 뒤에 폼을 채운다", async ({
  page,
}) => {
  const user = await login(page);
  const categories = await createCategories();
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
    categoryIds: categories.map((category) => category.id),
  });

  // 생성 중에 다른 페이지로 갔다가 리믹스로 돌아온 상황. 작업 목록 API는 가짜로 돌려준다.
  const now = Date.now();
  const job: ImageJob = {
    id: 990_101,
    kind: "GENERATE",
    model: Model.GOOGLE_IMAGEN,
    prompt: "진행 중인 작업의 프롬프트",
    enhancePrompt: false,
    enhancedPrompt: null,
    ratio: ImageRatio.RATIO_1_1,
    status: "RUNNING",
    creditCost: 0,
    progress: "생성 중",
    error: null,
    position: null,
    waitingForServer: false,
    image: null,
    createdAt: new Date(now).toISOString(),
    finishedAt: null,
    expiresAt: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
  };
  let currentJob = job;
  await page.route("**/api/image-jobs", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ success: true, jobs: [currentJob] }),
    }),
  );
  await page.evaluate(
    ([key, id]) => sessionStorage.setItem(key, id),
    [TRACKED_JOB_STORAGE_KEY, String(job.id)],
  );

  const remixImageLoaded = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === `/api/images/${image.id}`,
  );
  await page.goto(`/generate?remix=${image.id}`);
  await remixImageLoaded;
  const promptInput = page.getByLabel("프롬프트", { exact: true });
  await expect(promptInput).toHaveValue(job.prompt);

  // 작업이 도는 동안에는 그 작업의 요청 내용을 보여 주고, 리믹스는 주소에 남겨 둔 채 기다린다.
  // 리믹스 이미지를 받자마자 채우는 잘못이면 이 사이에 폼이 바뀌므로, 받은 뒤 잠시 지켜본다.
  await page.waitForTimeout(1_500);
  await expect(promptInput).toHaveValue(job.prompt);
  await expect(page.getByText("이미지 설정을 불러왔어요")).toHaveCount(0);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate?remix=${image.id}`);

  currentJob = {
    ...job,
    status: "SUCCEEDED",
    finishedAt: new Date().toISOString(),
    image: {
      id: image.id,
      imageUrl: image.imageUrl,
      ratio: ImageRatio.RATIO_1_1,
      size: "1024x1024",
    },
  };

  await expect(page.getByText("이미지 설정을 불러왔어요")).toBeVisible();
  await expectRemixedForm(
    page,
    categories.map((category) => category.name),
  );
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);
});

test("다른 회원의 편집 결과도 편집하기로 편집 탭 원본에 넣고, 그 파일을 편집 접수에 싣는다", async ({
  page,
}) => {
  await login(page);
  const owner = await createVerifiedUser("e2e-password-1234");
  const fixture = await createFixtureImage();
  const image = await createImage(owner.id, {
    prompt: "<image1>의 하늘을 밤으로 바꿔줘",
    model: QWEN_EDIT_IMAGE_MODEL,
    imageUrl: fixture.url,
  });
  // 접수는 가짜 202로 받는다. 서버를 기다리는 작업으로 돌려 화면이 추적하지 않게 한다.
  await page.route("**/api/edit-image", (route) =>
    route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        job: fakeJob({
          kind: "EDIT",
          model: Model.QWEN_IMAGE_21,
          waitingForServer: true,
        }),
      }),
    }),
  );

  await page.goto(`/image/${image.id}`);
  // 편집 결과라 리믹스는 없고 편집하기만 있다.
  await expect(page.getByRole("link", { name: EDIT_LINK })).toBeVisible();
  await expect(page.getByRole("link", { name: REMIX_LINK })).toHaveCount(0);
  await page.getByRole("link", { name: EDIT_LINK }).click();

  await expectEditSourceLoaded(page);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);

  await page.getByLabel("편집 지시문").fill("하늘을 밤으로 바꿔줘");
  const submitted = page.waitForRequest("**/api/edit-image");
  await page.getByRole("button", { name: /대기열에 추가|이미지 편집/ }).click();
  const body = (await submitted).postDataBuffer();

  // 갤러리 이미지 파일이 원본(source)으로 그대로 실렸다.
  expect(body).not.toBeNull();
  const text = body!.toString("latin1");
  expect(text).toContain(
    `name="source"; filename="${fixture.fileName}"\r\nContent-Type: image/png`,
  );
  expect(body!.includes(fixture.bytes)).toBe(true);
});

test("생성 결과에서 편집하기를 누르면 그 결과를 편집 탭 원본으로 넣는다", async ({
  page,
}) => {
  const user = await login(page);
  const fixture = await createFixtureImage();
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
    imageUrl: fixture.url,
  });
  // 생성이 막 끝난 상황. 따라가던 작업이 완료로 오면 결과 칸에 보인다.
  const job = fakeJob({
    status: "SUCCEEDED",
    finishedAt: new Date().toISOString(),
    image: {
      id: image.id,
      imageUrl: fixture.url,
      ratio: ImageRatio.RATIO_16_9,
      size: "64x40",
    },
  });
  await page.route("**/api/image-jobs", (route) =>
    route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({ success: true, jobs: [job] }),
    }),
  );
  await page.evaluate(
    ([key, id]) => sessionStorage.setItem(key, id),
    [TRACKED_JOB_STORAGE_KEY, String(job.id)],
  );

  await page.goto("/generate");
  await expect(page.getByText("이미지 생성 완료!")).toBeVisible();
  await page.getByRole("button", { name: EDIT_LINK }).click();

  await expectEditSourceLoaded(page);
});

test("편집할 이미지 파일을 받지 못하면 알리고 원본 칸을 비워 둔다", async ({
  page,
}) => {
  const user = await login(page);
  // 파일이 없는 이미지(404)
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
  });

  await page.goto(`/image/${image.id}`);
  await page.getByRole("link", { name: EDIT_LINK }).click();

  await expect(
    page.getByText("편집할 이미지를 불러오지 못했어요"),
  ).toBeVisible();
  await expect(page.getByRole("tab", { name: "이미지 편집" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("button", { name: "이미지 선택" })).toBeEnabled();
  await expect(page.getByRole("img", { name: "원본 이미지" })).toHaveCount(0);
});

test("비로그인이면 편집하기도 상세에 머물고 로그인 안내를 띄운다", async ({
  page,
}) => {
  const owner = await createVerifiedUser("e2e-password-1234");
  const image = await createImage(owner.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
  });

  await page.goto(`/image/${image.id}`, { waitUntil: "networkidle" });
  await page.getByRole("link", { name: EDIT_LINK }).click();

  await expect(
    page.getByText("로그인하면 이 이미지를 편집할 수 있어요."),
  ).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/image/${image.id}`);
});

test("원래 모델이 지금 목록에 없는 이미지는 프롬프트만 채우고 모델은 바꾸지 않았다고 알린다", async ({
  page,
}) => {
  const user = await login(page);
  // 모델 enum 도입 전 이름처럼 지금 목록에 없는 모델
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: "zimage",
  });

  await page.goto(`/image/${image.id}`);
  await page.getByRole("link", { name: REMIX_LINK }).click();

  await expect(page.getByText("이미지 설정을 불러왔어요")).toBeVisible();
  await expect(
    page.getByText(
      "원래 모델(zimage)은 지금 쓸 수 없어 다른 모델로 골라 두었어요.",
    ),
  ).toBeVisible();
  await expect(page.getByLabel("프롬프트", { exact: true })).toHaveValue(
    REMIX_PROMPT,
  );
  await expect(page.getByRole("combobox")).not.toContainText("zimage");
});

test("없는 이미지 번호로 편집하기에 들어오면 알리고 원본 칸을 비워 둔다", async ({
  page,
}) => {
  await login(page);

  await page.goto("/generate?edit=999999999");

  await expect(
    page.getByText("편집할 이미지를 불러오지 못했어요"),
  ).toBeVisible();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/generate`);
  await expect(page.getByRole("img", { name: "원본 이미지" })).toHaveCount(0);
});

test("편집 원본을 받는 중에 생성 탭으로 옮기면 받던 이미지를 넣지 않는다", async ({
  page,
}) => {
  const user = await login(page);
  const fixture = await createFixtureImage();
  const image = await createImage(user.id, {
    prompt: REMIX_PROMPT,
    model: Model.Z_IMAGE,
    imageUrl: fixture.url,
  });
  // 편집 원본을 받는 요청(fetch)만 붙잡아 둔다. 상세 페이지의 <img>는 그대로 보낸다.
  let release!: () => void;
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route(`**${fixture.url}`, async (route) => {
    if (route.request().resourceType() !== "fetch") return route.continue();
    await released;
    // 화면이 받기를 멈췄으면 이 요청은 이미 끊겨 응답을 보낼 수 없다.
    await route.continue().catch(() => {});
  });

  await page.goto(`/image/${image.id}`);
  await page.getByRole("link", { name: EDIT_LINK }).click();
  await expect(page.getByText("이미지를 불러오는 중")).toBeVisible();

  await page.getByRole("tab", { name: "이미지 생성" }).click();
  release();
  await page.waitForTimeout(1_000);
  await page.getByRole("tab", { name: "이미지 편집" }).click();

  await expect(page.getByRole("button", { name: "이미지 선택" })).toBeEnabled();
  await expect(page.getByRole("img", { name: "원본 이미지" })).toHaveCount(0);
  await expect(page.getByText("편집할 이미지를 불러오지 못했어요")).toHaveCount(
    0,
  );
});
