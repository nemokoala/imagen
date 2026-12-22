import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

test("편집 중 재조회 실패 후에도 표시한 크레딧과 제출하는 값이 같다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await e2ePrisma.user.update({
    where: { id: user.id, deletedAt: null },
    data: { role: "admin" },
  });
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.clock.install();
  let failures = 0;
  let unavailable = false;
  let saved: number | undefined;
  await page.route("**/api/credit-settings", (route) => {
    if (unavailable) {
      failures++;
      return route.fulfill({ status: 503, json: { message: "조회 실패" } });
    }
    return route.fulfill({ json: { stableDiffusionXl: saved ?? 10 } });
  });
  await page.route("**/api/admin/credit-settings", (route) => {
    saved = route.request().postDataJSON().stableDiffusionXl;
    return route.fulfill({ json: { stableDiffusionXl: saved } });
  });
  await page.goto("/admin?tab=credits");
  const actions = page.getByRole("group", { name: "크레딧 비용 설정" });
  await actions.getByRole("button", { name: "수정" }).click();
  const cost = page
    .getByRole("row")
    .filter({ hasText: "Stable Diffusion" })
    .getByRole("spinbutton");
  await cost.fill("23");
  // 1분 캐시를 만료시키고 네트워크 복구 시점에 실제 재조회가 일어나게 한다.
  unavailable = true;
  await page.clock.fastForward(61000);
  await page.evaluate(() => {
    window.dispatchEvent(new Event("offline"));
    window.dispatchEvent(new Event("online"));
  });
  await expect.poll(() => failures).toBeGreaterThanOrEqual(2);
  await expect(cost).toHaveValue("23");
  unavailable = false;
  await actions.getByRole("button", { name: "저장" }).click();
  await expect.poll(() => saved).toBe(23);
});

test("진행 중 요청이 있어도 다음 페이지 실패는 10초 갱신으로 사라지지 않는다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.clock.install();
  let reloads = 0;
  await page.route("**/api/image-jobs/history?**", (route) => {
    if (new URL(route.request().url()).searchParams.get("page") === "2") {
      return route.fulfill({
        status: 503,
        json: { message: "다음 페이지 조회 실패" },
      });
    }
    reloads++;
    return route.fulfill({
      json: {
        success: true,
        currentPage: 1,
        hasNextPage: true,
        totalCount: 2,
        jobs: [
          {
            id: 1,
            kind: "GENERATE",
            model: "Z-Image",
            status: "RUNNING",
            prompt: "진행 중 테스트",
            createdAt: new Date().toISOString(),
            creditCost: 1,
          },
        ],
        summary: {
          total: 2,
          active: 1,
          succeeded: 1,
          failed: 0,
          canceled: 0,
          spentCredits: 1,
          reservedCredits: 1,
          refundedCredits: 0,
        },
      },
    });
  });
  await page.goto("/profile?tab=jobs");
  const list = page.getByRole("region", { name: "생성 요청" });
  await list.getByText("진행 중 테스트").scrollIntoViewIfNeeded();
  const alert = list.getByRole("alert");
  await expect(alert).toHaveText("다음 목록을 불러오지 못했습니다.");
  await page.clock.fastForward(11000);
  await expect(alert).toBeVisible();
  expect(reloads).toBe(1);
});

test("관리자가 키보드로 정렬하고 조회 오류 복구 후 설정을 한 번만 저장한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await e2ePrisma.user.update({
    where: { id: user.id, deletedAt: null },
    data: { role: "admin" },
  });

  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.goto("/admin");
  const email = page.getByRole("columnheader", { name: "이메일" });
  await expect(page.getByText(user.email, { exact: true })).toBeVisible();
  await email.getByRole("button").press("Enter");
  await expect(email).toHaveAttribute("aria-sort", "ascending");
  await email.getByRole("button").press("Enter");
  await expect(email).toHaveAttribute("aria-sort", "descending");

  // 다른 설정은 건드리지 않고 조회 실패와 저장 대기만 재현한다.
  let unavailable = true;
  let saves = 0;
  let finishSave!: () => void;
  const pending = new Promise<void>((resolve) => {
    finishSave = resolve;
  });
  const status = { dailyLimit: 5, dateKey: "2026-01-01", used: 0, byModel: [] };
  await page.route("**/api/admin/cloud-limit", async (route) => {
    if (unavailable) {
      return route.fulfill({ status: 503, json: { message: "조회 실패" } });
    }
    if (route.request().method() === "PATCH") {
      saves++;
      await pending;
      status.dailyLimit = route.request().postDataJSON().dailyLimit;
    }
    await route.fulfill({ json: status });
  });

  await page.getByRole("tab", { name: "크레딧 비용 설정" }).click();
  await expect(
    page.getByText("클라우드 생성 한도를 불러오지 못했습니다."),
  ).toBeVisible();
  unavailable = false;
  await page.getByRole("button", { name: "다시 시도" }).click();
  const limit = page.getByRole("spinbutton", { name: "하루 한도" });
  await expect(limit).toHaveValue("5");
  // 같은 탭 안에서 두 설정 영역이 각각 독립적인 편집 상태를 가진다.
  const actions = page.getByRole("group", { name: "클라우드 생성 한도" });
  const edit = actions.getByRole("button", { name: "수정" });
  await edit.click();
  await limit.fill("8");
  await actions.getByRole("button", { name: "취소" }).click();
  await expect(limit).toHaveValue("5");
  await edit.click();
  await limit.fill("7");
  const save = actions.getByRole("button", { name: "저장" });
  const width = await save.evaluate((el) => el.getBoundingClientRect().width);
  try {
    await save.press("Enter");
    await expect(save).toBeDisabled();
    await expect(save).toHaveAttribute("aria-busy", "true");
    await expect(limit).toBeDisabled();
    await expect(actions.getByRole("button", { name: "취소" })).toBeDisabled();
    expect(await save.evaluate((el) => el.getBoundingClientRect().width)).toBe(
      width,
    );
    await page.keyboard.press("Enter");
  } finally {
    finishSave();
  }
  await expect(save).toHaveCount(0);
  await expect(limit).toHaveValue("7");
  expect(saves).toBe(1);
});

test("빈 프로필에서 댓글 안내와 생성 요청의 이동 링크를 구분한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.goto("/profile");
  await page.getByRole("link", { name: "작성한 댓글" }).click();
  await expect(page.getByText("아직 작성한 댓글이 없어요.")).toBeVisible();
  await page.getByRole("link", { name: "생성 요청" }).click();
  await expect(page.getByText("아직 생성 요청이 없어요.")).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: "생성 요청" })
      .getByRole("link", { name: "이미지 생성하기" }),
  ).toHaveAttribute("href", "/ko/generate");
});

test("다음 댓글 조회에 실패해도 기존 목록을 유지하고 다시 시도한다", async ({
  page,
}) => {
  const password = "e2e-password-1234";
  const user = await createVerifiedUser(password);
  let retry = false;
  let firstPageRequests = 0;
  await page.route("**/api/users/*/comments?**", async (route) => {
    const currentPage = Number(
      new URL(route.request().url()).searchParams.get("page"),
    );
    if (currentPage === 1) firstPageRequests++;
    if (currentPage === 2 && !retry) {
      return route.fulfill({
        status: 503,
        json: { message: "다음 페이지 조회 실패" },
      });
    }
    await route.fulfill({
      json: {
        currentPage,
        totalCount: 2,
        hasNextPage: currentPage === 1,
        comments: [
          {
            id: currentPage,
            imageId: currentPage,
            content: `테스트 댓글 ${currentPage}`,
            image: null,
            createdAt: new Date().toISOString(),
          },
        ],
      },
    });
  });
  await openLoginPage(page);
  await submitLogin(page, user.email, password);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.goto("/profile?tab=comments");
  const list = page.getByRole("region", { name: "작성한 댓글" });
  await list.getByText("테스트 댓글 1").scrollIntoViewIfNeeded();
  await expect(list.getByRole("alert")).toHaveText(
    "다음 목록을 불러오지 못했습니다.",
  );
  await expect(list.getByText("테스트 댓글 1")).toBeVisible();
  retry = true;
  await list.getByRole("button", { name: "다시 시도" }).click();
  await expect(list.getByText("테스트 댓글 2")).toBeVisible();
  await expect(list.getByText("테스트 댓글 1")).toBeVisible();
  expect(firstPageRequests).toBe(1);
});
