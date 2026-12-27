import { E2E_BASE_URL } from "./env";
import { openLoginPage, submitLogin } from "./support/auth";
import { createVerifiedUser, e2ePrisma } from "./support/db";
import { expect, test } from "./support/test";

/** 헤더 팝업은 최근 20개만 보여 주고, 프로필 알림 탭에서 전체를 보고 읽고 지운다. */

const PASSWORD = "e2e-password-1234";

test.afterAll(async () => {
  await e2ePrisma.$disconnect();
});

test("팝업의 전체 보기로 알림 탭에 가서 이어 보고, 지우고, 모두 읽는다", async ({
  page,
}, testInfo) => {
  const user = await createVerifiedUser(PASSWORD);
  const actor = await createVerifiedUser(PASSWORD);
  // 1번이 가장 오래된 알림이다. 25번만 좋아요, 나머지는 생성 완료다.
  await e2ePrisma.notification.createMany({
    data: Array.from({ length: 25 }, (_, i) => ({
      userId: user.id,
      type: i === 24 ? ("LIKE" as const) : ("GENERATION_DONE" as const),
      actorId: i === 24 ? actor.id : null,
      message:
        i === 24
          ? `${actor.nickname}님이 회원님의 이미지를 좋아합니다.`
          : `알림 ${i + 1}번`,
      // 오래된 10개는 읽은 알림
      isRead: i < 10,
    })),
  });

  await openLoginPage(page);
  await submitLogin(page, user.email, PASSWORD);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);

  await page.getByRole("button", { name: "15", exact: true }).click();
  const popover = page.getByRole("dialog");
  await expect(popover).toContainText(
    `${actor.nickname}님이 회원님의 이미지를 좋아합니다.`,
  );
  await expect(popover.getByText("알림 6번", { exact: true })).toHaveCount(1);
  await expect(popover.getByText("알림 5번", { exact: true })).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("popover.png") });

  await popover.getByRole("link", { name: "전체 보기" }).click();
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/profile?tab=notifications`);
  await expect(popover).toHaveCount(0);

  const region = page.getByRole("region", { name: "알림", exact: true });
  const rows = region.getByRole("listitem");
  await expect(rows.first()).toContainText(actor.nickname);
  await page.screenshot({ path: testInfo.outputPath("tab.png") });
  await rows.last().scrollIntoViewIfNeeded();
  await expect(rows).toHaveCount(25);

  await rows.first().getByRole("button", { name: "알림 삭제" }).click();
  await expect(rows).toHaveCount(24);
  await expect(
    region.getByRole("group", { name: "알림", exact: true }),
  ).toBeFocused();

  await region.getByRole("radio", { name: /안 읽음/ }).click();
  await expect(rows).toHaveCount(14);
  await region.getByRole("button", { name: "모두 읽음" }).click();
  await expect(region.getByText("안 읽은 알림이 없어요.")).toBeVisible();
  await expect(region.getByRole("button", { name: "모두 읽음" })).toHaveCount(
    0,
  );

  // 필터를 바꾸는 순간에도 모두 읽기 전의 옛 목록(안 읽음 표시)이 보이지 않는다. 응답을 붙잡아 두고 확인한다.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/api\/notifications\?.*filter=all/, async (route) => {
    await held;
    await route.continue();
  });
  await region.getByRole("radio", { name: "전체" }).click();
  await expect(region.getByRole("radio", { name: "전체" })).toBeChecked();
  await expect(rows).toHaveCount(0);
  release();
  await expect(rows.first()).toBeVisible();
  await expect(region.getByRole("button", { name: "모두 읽음" })).toHaveCount(
    0,
  );
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(rows.first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("tab-mobile.png") });
});

test("목록을 다시 받지 못해도 지운 줄은 바로 사라지고 나머지 목록은 남는다", async ({
  page,
}) => {
  const user = await createVerifiedUser(PASSWORD);
  await e2ePrisma.notification.createMany({
    data: [1, 2, 3].map((n) => ({
      userId: user.id,
      type: "GENERATION_DONE" as const,
      message: `알림 ${n}번`,
    })),
  });
  await openLoginPage(page);
  await submitLogin(page, user.email, PASSWORD);
  await expect(page).toHaveURL(`${E2E_BASE_URL}/ko/explore`);
  await page.goto("/profile?tab=notifications");

  const region = page.getByRole("region", { name: "알림", exact: true });
  const rows = region.getByRole("listitem");
  await expect(rows).toHaveCount(3);

  // 응답을 붙잡아 다시 받는 중을 만들고, 그다음 실패시킨다.
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  let failures = 0;
  await page.route(/\/api\/notifications\?.*filter=all/, async (route) => {
    await held;
    await route.fulfill({
      status: 503,
      json: { success: false, message: "조회 실패" },
    });
    failures += 1;
  });
  await rows.first().getByRole("button", { name: "알림 삭제" }).click();
  await expect(rows).toHaveCount(2);

  // 재시도(QueryProviders의 retry: 1)까지 실패해 오류 상태가 된 뒤에도 남아 있어야 한다.
  release();
  await expect.poll(() => failures).toBe(2);
  // 바뀌지 않는 것을 보는 검사라, 오류 상태가 화면에 반영될 틈을 준다.
  await page.waitForTimeout(500);
  await expect(region.getByText("알림을 불러오지 못했습니다.")).toHaveCount(0);
  await expect(rows).toHaveCount(2);
});
