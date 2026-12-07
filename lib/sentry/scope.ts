import * as Sentry from "@sentry/nextjs";

/**
 * 요청과 떨어진 빈 Sentry 범위와 새 트레이스에서 fn을 실행한다.
 *
 * Node는 setTimeout 콜백에 그 타이머를 건 곳의 비동기 맥락을 넘긴다. 생성 워커는 API 요청 안에서
 * wake()로 타이머를 걸므로, 감싸지 않으면 워커가 그 요청의 사용자·요청 정보·breadcrumb를 물려받아
 * 다른 사용자 작업의 오류에 붙이고, 워커의 DB span도 그 요청의 트레이스에 섞인다.
 * 새 현재 범위에는 클라이언트가 없으면 이벤트가 버려지므로 지금 클라이언트를 이어 붙인다.
 */
export function runOutsideRequestScope<T>(fn: () => T): T {
  const scope = new Sentry.Scope();
  scope.setClient(Sentry.getClient());
  return Sentry.withIsolationScope(new Sentry.Scope(), () =>
    Sentry.withScope(scope, () => Sentry.startNewTrace(fn)),
  );
}
