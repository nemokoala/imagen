// Node 서버(API 라우트·서버 컴포넌트·생성 워커)의 Sentry 설정. instrumentation.ts의 register()가 불러온다.
import * as Sentry from "@sentry/nextjs";
import {
  SENTRY_DATA_COLLECTION,
  SENTRY_ENVIRONMENT,
  SENTRY_TRACES_SAMPLE_RATE,
} from "@/constants/sentry.constants";
import { isIgnoredOutgoingRequest } from "@/lib/sentry/outgoingRequests";
import { stripUrlQueryFromSpan } from "@/lib/sentry/stripUrlQuery";

Sentry.init({
  // DSN이 비어 있으면 SDK가 아무것도 보내지 않는다. 테스트와 DSN을 넣지 않은 PC는 이 상태다.
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: SENTRY_ENVIRONMENT,
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSendSpan: stripUrlQueryFromSpan,
  integrations: [
    // 기본 fetch 계측을 같은 이름으로 덮어 Discord 웹훅 호출만 뺀다(lib/sentry/outgoingRequests.ts).
    Sentry.nativeNodeFetchIntegration({
      ignoreOutgoingRequests: isIgnoredOutgoingRequest,
    }),
  ],
});
