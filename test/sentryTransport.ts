import type * as Sentry from "@sentry/nextjs";

/**
 * 아무것도 보내지 않는 Sentry 전송기. 실제 SDK를 켜는 테스트의 Sentry.init에 넣는다.
 * beforeSend에서 이벤트를 버려도 Sentry.close()는 버린 개수(client_report)를 DSN 주소로 보내고 응답을 기다린다.
 * 닫힌 포트로 보내면 연결을 바로 거부하지 않는 환경(배포 러너)에서 테스트가 끝나지 않는다.
 */
export const silentTransport: NonNullable<
  Sentry.NodeOptions["transport"]
> = () => ({
  send: async () => ({}),
  flush: async () => true,
});
