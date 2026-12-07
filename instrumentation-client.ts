// 브라우저의 Sentry 설정. Next가 앱 코드보다 먼저 이 파일을 실행한다.
import * as Sentry from "@sentry/nextjs";
import {
  SENTRY_DATA_COLLECTION,
  SENTRY_ENVIRONMENT,
  SENTRY_TRACES_SAMPLE_RATE,
} from "@/constants/sentry.constants";
import {
  createReplayUrlGuard,
  stripUrlQueryFromRecordingEvent,
  stripUrlQueryFromReplayEvent,
} from "@/lib/sentry/replayPrivacy";
import { stripUrlQueryFromSpan } from "@/lib/sentry/stripUrlQuery";

// 메일 인증 토큰·이메일이 쿼리에 붙은 페이지를 지나간 문서에서는 리플레이를 올리지 않는다.
const replayUrlGuard = createReplayUrlGuard(() => {
  void Sentry.getReplay()?.stop();
});

// 민감한 주소로 바로 들어온 문서(메일의 인증 링크, 새로 고침)에서는 리플레이를 아예 붙이지 않는다.
// 오류 뒤 녹화를 이어 가던 세션은 새로 고친 페이지에서 곧바로 녹화를 다시 시작하는데,
// 켠 직후의 stop()은 아직 시작 전이라 듣지 않아 녹화의 페이지 정보에 이메일이 실려 올라갔다.
replayUrlGuard.note(window.location.href);

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: SENTRY_ENVIRONMENT,
  tracesSampleRate: SENTRY_TRACES_SAMPLE_RATE,
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSendSpan: stripUrlQueryFromSpan,
  // 세션 리플레이: 오류가 난 세션만 보낸다. SDK가 최근 화면 기록을 메모리에 들고 있다가
  // 오류가 나면 그 직전부터 올린다. 무료 요금제는 한 달 50개라 평소 세션은 녹화하지 않는다.
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 1.0,
  integrations: [
    // 기본값이 모든 글자·입력값을 가리고 이미지·영상을 막는다(maskAllText·maskAllInputs·blockAllMedia).
    // 화면에 프롬프트·생성 이미지·이메일이 나오므로 이 기본값을 풀지 않는다.
    // 녹화에 남는 주소의 쿼리는 지우고, 지울 수 없는 곳(페이지 정보)은 replayUrlGuard가 막는다.
    ...(replayUrlGuard.allowsReplay()
      ? [
          Sentry.replayIntegration({
            beforeAddRecordingEvent: stripUrlQueryFromRecordingEvent,
            beforeErrorSampling: () => replayUrlGuard.allowsReplay(),
          }),
        ]
      : []),
    { name: "StripReplayUrlQuery", processEvent: stripUrlQueryFromReplayEvent },
  ],
});

// 페이지 이동을 트레이스로 남기고, 화면 안 이동으로 민감한 주소에 들어가는 경우도 본다
// (가입·로그인 뒤 /auth/verify-email?email=…로 router.push).
export function onRouterTransitionStart(href: string, navigationType: string) {
  replayUrlGuard.note(href);
  Sentry.captureRouterTransitionStart(href, navigationType);
}
