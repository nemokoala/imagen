import { ImageJobStatus } from "@/lib/generated/prisma";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/**
 * 크레딧 원장 화면.
 * - 사용자: 프로필 크레딧 탭에서 내역을 최신순으로 본다. 관리자 메모는 보이지 않는다.
 * - 관리자: 유저 관리의 크레딧 관리 창에서 메모와 함께 조정하면 원장에 남고 창의 내역과 대사 결과에 보인다.
 * 생성은 하지 않는다. 끝난 작업과 원장 행은 DB에 바로 넣는다(서비스가 남기는 모양 그대로).
 */

const PASSWORD = "e2e-password-1234";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

async function login(page: import("@playwright/test").Page, email: string) {
  await openLoginPage(page);
  await submitLogin(page, email, PASSWORD);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
}

/** 기존 잔액 100 → 생성 차감(완성) → 생성 차감(실패) → 환불 → 관리자 조정(+150, 메모) */
async function seedLedger(userId: number, adminId: number) {
  const expiresAt = new Date(Date.now() + 60 * 60_000);
  const image = await e2ePrisma.generatedImage.create({
    data: {
      userId,
      prompt: "바다 위 등대",
      imageUrl: "/api/uploads/images/e2e-missing.png",
      model: Model.Z_IMAGE,
    },
  });
  const done = await e2ePrisma.imageJob.create({
    data: {
      userId,
      model: Model.Z_IMAGE,
      prompt: "바다 위 등대",
      ratio: ImageRatio.RATIO_1_1,
      creditCost: 10,
      status: ImageJobStatus.SUCCEEDED,
      imageId: image.id,
      finishedAt: new Date(),
      expiresAt,
    },
  });
  const failed = await e2ePrisma.imageJob.create({
    data: {
      userId,
      model: Model.QWEN_IMAGE_21,
      kind: "EDIT",
      prompt: "모자를 씌워줘",
      ratio: ImageRatio.RATIO_1_1,
      creditCost: 10,
      status: ImageJobStatus.FAILED,
      error: "AI 서버 오류",
      finishedAt: new Date(),
      expiresAt,
    },
  });
  const rows = [
    { type: "OPENING_BALANCE", amount: 100, balanceAfter: 100 },
    {
      type: "GENERATION_CHARGE",
      amount: -10,
      balanceAfter: 90,
      imageJobId: done.id,
    },
    {
      type: "GENERATION_CHARGE",
      amount: -10,
      balanceAfter: 80,
      imageJobId: failed.id,
    },
    {
      type: "GENERATION_REFUND",
      amount: 10,
      balanceAfter: 90,
      imageJobId: failed.id,
    },
    {
      type: "ADMIN_ADJUSTMENT",
      amount: 150,
      balanceAfter: 240,
      adminId,
      memo: "내부 메모: 사용자에게 보이면 안 됨",
    },
  ] as const;
  for (const row of rows) {
    await e2ePrisma.creditTransaction.create({ data: { userId, ...row } });
  }
  await e2ePrisma.user.update({
    where: { id: userId },
    data: { credits: 240, creditLedgerStartedAt: new Date() },
  });
  return { image };
}

async function createAdmin() {
  const admin = await createVerifiedUser(PASSWORD);
  return e2ePrisma.user.update({
    where: { id: admin.id },
    data: { role: "admin" },
  });
}

test("프로필 크레딧 탭에서 내역을 최신순으로 보고, 관리자 메모는 보이지 않는다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);
  const { image } = await seedLedger(user.id, admin.id);

  await login(page, user.email);
  await page.goto("/profile");
  // 헤더의 크레딧 숫자를 누르면 크레딧 탭이 열린다.
  await page.getByRole("button", { name: /240\s*Credits/ }).click();
  await expect(page).toHaveURL(/tab=credits/);
  await expect(
    page.getByRole("heading", { name: "크레딧 내역" }),
  ).toBeVisible();

  const items = page
    .getByRole("tabpanel", { name: "크레딧" })
    .getByRole("listitem");
  await expect(items).toHaveCount(5);
  await expect(items.nth(0)).toContainText("관리자 조정");
  await expect(items.nth(0)).toContainText("+150");
  await expect(items.nth(0)).toContainText("잔액 240");
  await expect(items.nth(1)).toContainText("편집 환불");
  await expect(items.nth(1)).toContainText("실패");
  await expect(items.nth(2)).toContainText("이미지 편집");
  await expect(items.nth(3)).toContainText("이미지 생성");
  await expect(items.nth(4)).toContainText("기존 잔액");
  await expect(page.getByText("내부 메모")).toHaveCount(0);

  // 완성된 이미지를 만든 차감만 이미지 상세로 이어진다.
  await expect(items.nth(3).getByRole("link")).toHaveAttribute(
    "href",
    `/ko/image/${image.id}`,
  );
  await expect(items.nth(2).getByRole("link")).toHaveCount(0);
});

test("프로필 크레딧 내역은 아래로 내리면 다음 줄을 겹치지 않게 이어 받는다", async ({
  page,
}) => {
  const user = await createVerifiedUser(PASSWORD);
  // 한 번에 20줄을 받으므로 25줄이면 두 번에 나눠 받는다.
  for (let i = 0; i < 25; i += 1) {
    await e2ePrisma.creditTransaction.create({
      data: {
        userId: user.id,
        type: i === 0 ? "OPENING_BALANCE" : "ATTENDANCE_REWARD",
        amount: i === 0 ? 100 : 1,
        balanceAfter: 100 + i,
      },
    });
  }
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 124, creditLedgerStartedAt: new Date() },
  });

  await login(page, user.email);
  await page.goto("/profile?tab=credits");
  const items = page
    .getByRole("tabpanel", { name: "크레딧" })
    .getByRole("listitem");
  await expect(items).toHaveCount(20);
  await items.last().scrollIntoViewIfNeeded();
  await expect(items).toHaveCount(25);
  // 최신순으로 한 번씩: 잔액 124부터 100까지
  await expect(items.first()).toContainText("잔액 124");
  await expect(items.last()).toContainText("기존 잔액");
});

test("크레딧 내역이 없으면 빈 상태를 보여 준다", async ({ page }) => {
  const user = await createVerifiedUser(PASSWORD);

  await login(page, user.email);
  await page.goto("/profile?tab=credits");

  await expect(page.getByText("아직 크레딧 내역이 없어요.")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "이미지 생성하기" }),
  ).toBeVisible();
});

test("관리자가 메모와 함께 조정하면 원장에 차액이 남고 창의 내역과 대사 결과에 보인다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);

  await login(page, admin.email);
  await page.goto("/admin?tab=users");
  await page.getByLabel("유저 검색").fill(user.nickname);
  await page
    .getByRole("button", { name: `${user.nickname} 크레딧 관리` })
    .click();

  const dialog = page.getByRole("dialog", {
    name: `크레딧 관리 · ${user.nickname}`,
  });
  // 원장을 시작하지 않은 계정(가입 뒤 크레딧이 바뀐 적 없음)
  await expect(dialog.getByText(/원장 시작 전/)).toBeVisible();

  await dialog.getByLabel("목표 잔액").fill("250");
  await expect(dialog.getByText(/현재 100 → 250 \(\+150\)/)).toBeVisible();
  await dialog.getByLabel("메모 (선택)").fill("이벤트 보상");
  await dialog.getByRole("button", { name: "저장" }).click();

  await expect(
    page.getByText("크레딧을 조정했습니다 (+150, 잔액 250)."),
  ).toBeVisible();
  await expect(dialog.getByText(/원장 대사 일치/)).toBeVisible();
  const adjustRow = dialog.getByRole("row").filter({ hasText: "관리자 조정" });
  await expect(adjustRow).toContainText("+150");
  await expect(adjustRow).toContainText("이벤트 보상");
  await expect(adjustRow).toContainText(admin.nickname);
  // 기존 잔액은 지급이 아니라 그때 잔액이라 부호와 지급 색을 붙이지 않는다(프로필과 같다).
  const openingAmount = dialog
    .getByRole("row")
    .filter({ hasText: "기존 잔액" })
    .getByRole("cell")
    .nth(2);
  await expect(openingAmount).toHaveText("100");
  await expect(openingAmount.locator("span")).not.toHaveClass(/text-success/);
  // 저장하면 입력칸을 비운다. 목표 잔액은 새 잔액에서 다시 시작한다.
  await expect(dialog.getByLabel("목표 잔액")).toHaveValue("250");
  await expect(dialog.getByLabel("메모 (선택)")).toHaveValue("");

  const rows = await e2ePrisma.creditTransaction.findMany({
    where: { userId: user.id },
    orderBy: { id: "asc" },
  });
  expect(
    rows.map((row) => [row.type, row.amount, row.balanceAfter, row.memo]),
  ).toEqual([
    ["OPENING_BALANCE", 100, 100, null],
    ["ADMIN_ADJUSTMENT", 150, 250, "이벤트 보상"],
  ]);
  expect(rows[1].adminId).toBe(admin.id);
});

test("조정 창은 잔액이 바뀌어도 관리자가 입력한 값을 지우지 않고, 손대지 않은 목표 잔액만 새 잔액을 따른다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);
  // 내역이 두 페이지(한 페이지 10줄)가 되도록 원장을 12줄 넣는다.
  for (let i = 0; i < 12; i += 1) {
    await e2ePrisma.creditTransaction.create({
      data: {
        userId: user.id,
        type: i === 0 ? "OPENING_BALANCE" : "ADMIN_ADJUSTMENT",
        amount: i === 0 ? 100 : 1,
        balanceAfter: 100 + i,
        adminId: i === 0 ? null : admin.id,
      },
    });
  }
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 111, creditLedgerStartedAt: new Date() },
  });

  await login(page, admin.email);
  await page.goto("/admin?tab=users");
  await page.getByLabel("유저 검색").fill(user.nickname);
  await page
    .getByRole("button", { name: `${user.nickname} 크레딧 관리` })
    .click();
  const dialog = page.getByRole("dialog", {
    name: `크레딧 관리 · ${user.nickname}`,
  });
  const target = dialog.getByLabel("목표 잔액");
  const memo = dialog.getByLabel("메모 (선택)");
  await expect(dialog.getByText(/원장 대사 일치/)).toBeVisible();
  await expect(target).toHaveValue("111");

  // 손대지 않은 목표 잔액은 다시 받은 내역의 잔액을 따른다.
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 300 },
  });
  await dialog.getByRole("button", { name: "다음 페이지" }).click();
  await expect(dialog.getByText("2 / 2")).toBeVisible();
  await expect(dialog.getByText(/현재 잔액 300/)).toBeVisible();
  await expect(target).toHaveValue("300");

  // 입력한 값은 잔액이 다시 바뀌어도 남고, 차액 안내는 새 잔액으로 계산한다.
  await target.fill("500");
  await memo.fill("메모 유지");
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 777 },
  });
  await dialog.getByRole("button", { name: "이전 페이지" }).click();
  await expect(dialog.getByText("1 / 2")).toBeVisible();
  await expect(dialog.getByText(/현재 잔액 777/)).toBeVisible();
  await expect(target).toHaveValue("500");
  await expect(memo).toHaveValue("메모 유지");
  await expect(dialog.getByText(/현재 777 → 500 \(-277\)/)).toBeVisible();

  // 저장하면 입력을 비운다. 그 뒤로는 목표 잔액이 다시 새 잔액을 따른다.
  await dialog.getByRole("button", { name: "저장" }).click();
  await expect(
    page.getByText("크레딧을 조정했습니다 (-277, 잔액 500)."),
  ).toBeVisible();
  await expect(memo).toHaveValue("");
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 600 },
  });
  await dialog.getByRole("button", { name: "다음 페이지" }).click();
  await expect(dialog.getByText(/현재 잔액 600/)).toBeVisible();
  await expect(target).toHaveValue("600");
});

test("관리자가 본 뒤 잔액이 바뀌면 저장을 409로 막고, 새 잔액으로 다시 확인한 뒤 저장한다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);

  await login(page, admin.email);
  await page.goto("/admin?tab=users");
  await page.getByLabel("유저 검색").fill(user.nickname);
  await page
    .getByRole("button", { name: `${user.nickname} 크레딧 관리` })
    .click();
  const dialog = page.getByRole("dialog", {
    name: `크레딧 관리 · ${user.nickname}`,
  });
  await expect(dialog.getByText(/원장 시작 전/)).toBeVisible();

  await dialog.getByLabel("목표 잔액").fill("250");
  await dialog.getByLabel("메모 (선택)").fill("이벤트 보상");
  await expect(dialog.getByText(/현재 100 → 250 \(\+150\)/)).toBeVisible();
  // 창을 연 뒤 사용자의 생성 차감처럼 잔액이 바뀐다(화면은 아직 모른다).
  await e2ePrisma.user.update({
    where: { id: user.id },
    data: { credits: 120 },
  });
  await dialog.getByRole("button", { name: "저장" }).click();

  await expect(
    page.getByText(
      "잔액이 그사이 바뀌었습니다. 새 잔액을 확인하고 다시 저장해주세요.",
    ),
  ).toBeVisible();
  // 바꾸지 않았고, 새 잔액을 다시 받아 차액 안내가 바뀐다. 입력은 남는다.
  expect(
    await e2ePrisma.creditTransaction.count({ where: { userId: user.id } }),
  ).toBe(0);
  await expect(dialog.getByText(/현재 120 → 250 \(\+130\)/)).toBeVisible();
  await expect(dialog.getByLabel("메모 (선택)")).toHaveValue("이벤트 보상");

  await dialog.getByRole("button", { name: "저장" }).click();
  await expect(
    page.getByText("크레딧을 조정했습니다 (+130, 잔액 250)."),
  ).toBeVisible();
});

test("조정을 저장하는 동안에는 입력을 잠가, 그사이 고친 값이 앞 저장의 성공 처리로 지워지지 않게 한다", async ({
  page,
}) => {
  const admin = await createAdmin();
  const user = await createVerifiedUser(PASSWORD);
  await login(page, admin.email);
  await page.goto("/admin?tab=users");
  await page.getByLabel("유저 검색").fill(user.nickname);
  await page
    .getByRole("button", { name: `${user.nickname} 크레딧 관리` })
    .click();
  const dialog = page.getByRole("dialog", {
    name: `크레딧 관리 · ${user.nickname}`,
  });
  const target = dialog.getByLabel("목표 잔액");
  const memo = dialog.getByLabel("메모 (선택)");
  await expect(dialog.getByText(/원장 시작 전/)).toBeVisible();

  // 저장 응답을 붙잡아 두어 저장 중인 상태를 만든다.
  let release!: () => void;
  const released = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/admin/users/*/credit", async (route) => {
    if (route.request().method() === "PATCH") await released;
    await route.continue();
  });

  await target.fill("250");
  await memo.fill("이벤트 보상");
  await dialog.getByRole("button", { name: "저장" }).click();
  await expect(target).not.toBeEditable();
  await expect(memo).not.toBeEditable();

  release();
  await expect(
    page.getByText("크레딧을 조정했습니다 (+150, 잔액 250)."),
  ).toBeVisible();
  await expect(target).toBeEditable();
  await expect(memo).toBeEditable();
  await expect(memo).toHaveValue("");
});
