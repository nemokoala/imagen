import { expect, test } from "./support/test";

/**
 * 서버 액션은 Next 라우터의 상태 큐를 거친다. 부르는 순간 라우터 상태가 응답을 기다리는 Promise로 바뀐다.
 * 페이지가 뜨는 동안 부르면, 서버 컴포넌트 오류로 오류 경계(app/[locale]/error.tsx)를 그리는 렌더와 겹쳐
 * 운영 빌드에서 오류 화면 대신 React #310으로 화면이 통째로 비었다.
 * 레이아웃의 컴포넌트는 모든 페이지에서 돌므로, 로드 중 확인은 서버 액션이 아니라 API(fetch)로 한다.
 * 그 증상은 next dev에서는 나지 않아 여기서는 원인(로드 중 서버 액션 요청)을 본다.
 */
test("페이지를 여는 동안 서버 액션을 부르지 않는다", async ({ page }) => {
  const actionRequests: string[] = [];
  const sessionChecks: string[] = [];
  page.on("request", (request) => {
    // 서버 액션 요청은 Next-Action 헤더를 단 POST다.
    if (request.headers()["next-action"]) actionRequests.push(request.url());
    if (new URL(request.url()).pathname === "/api/auth/session") {
      sessionChecks.push(request.url());
    }
  });

  await page.goto("/auth/login", { waitUntil: "networkidle" });

  expect(actionRequests).toEqual([]);
  // 로그인 확인이 실제로 돈 뒤에 본 것인지 확인한다. 돌기 전에 끝났다면 위 검사는 의미가 없다.
  expect(sessionChecks).toHaveLength(1);
});
