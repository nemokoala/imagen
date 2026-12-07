// Node 서버(API 라우트·서버 컴포넌트·생성 워커)의 Sentry 설정. instrumentation.ts의 register()가 불러온다.
import * as Sentry from "@sentry/nextjs";
import {
  SENTRY_DATA_COLLECTION,
  SENTRY_ENVIRONMENT,
  SENTRY_REPEAT_WINDOW_MS,
  SENTRY_TRACES_SAMPLE_RATE,
} from "@/constants/sentry.constants";
import { isIgnoredOutgoingRequest } from "@/lib/sentry/outgoingRequests";
import { stripUrlQueryFromSpan } from "@/lib/sentry/stripUrlQuery";
import { createRepeatedEventThrottle } from "@/lib/sentry/throttle";

Sentry.init({
  // DSN이 비어 있으면 SDK가 아무것도 보내지 않는다. 테스트와 DSN을 넣지 않은 PC는 이 상태다.
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: SENTRY_ENVIRONMENT,
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSendSpan: stripUrlQueryFromSpan,
  // 외부 서비스 장애처럼 요청마다 나는 같은 오류는 10분에 한 번만 보내 월 한도를 지킨다.
  beforeSend: createRepeatedEventThrottle(SENTRY_REPEAT_WINDOW_MS),
  integrations: [
    // 기본 fetch 계측을 같은 이름으로 덮어 Discord 웹훅 호출만 뺀다(lib/sentry/outgoingRequests.ts).
    Sentry.nativeNodeFetchIntegration({
      ignoreOutgoingRequests: isIgnoredOutgoingRequest,
    }),
  ],
});
