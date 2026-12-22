---
description: 오류 처리·로깅·외부 요청·계측이나 Sentry 환경 변수를 바꿀 때
paths:
  - "lib/sentry/**"
  - "lib/errors/**"
  - "constants/sentry.constants.ts"
  - "instrumentation*.ts"
  - "sentry.server.config.ts"
  - "app/global-error.tsx"
---

## 에러 모니터링 (Sentry)

- 설계와 설정 순서는 `docs/sentry.md`에 있다. 보내는 범위나 잡는 위치를 바꾸면 그 문서도 같이 고친다.
- API 라우트 오류는 `errorHandler`가 보낸다. 라우트가 오류를 모두 잡으므로 Next의 `onRequestError`에는 닿지 않는다. 4xx `ApiError`와 P2034는 보내지 않고 5xx와 알 수 없는 오류만 보낸다. 서버는 같은 오류를 10분에 한 번만 보낸다(`lib/sentry/throttle.ts`). 외부 서비스 장애 동안 요청마다 같은 오류가 나도 무료 요금제 월 한도를 쓰지 않게 하려는 것이다.
- 라우트에서 요청 본문은 `request.json()` 대신 `readJsonBody`, `request.formData()` 대신 `readFormDataBody`(둘 다 `lib/http/requestBody.ts`)로 읽는다. 본문이 JSON·폼이 아니면 400으로 바꾼다. 그대로 쓰면 깨진 본문이 500이 되어 Sentry·Discord로 가고 누구나 알림을 쏟아낼 수 있다. JSON은 그 오류 메시지에 본문 앞부분까지 담긴다.
- 무료 요금제는 Sentry가 Discord로 알리지 못하므로 앱이 Discord 에러 채널로 보내고, Sentry로 보낸 오류면 `withSentryLink`(`lib/sentry/eventLink.ts`)로 이벤트 링크를 붙인다. Discord로 오류를 보내는 코드를 새로 만들 때 `captureException`이 돌려준 ID로 같이 붙인다.
- 오류를 잡아서 삼키는 코드를 새로 만들 때, 그 오류가 버그라면 `captureUnexpectedError`(`lib/errors/errorHandler.ts`, 4xx·P2034는 거른다)나 `Sentry.captureException`을 부른다. AI 서버 꺼짐(`LocalServerUnavailableError`)·생성 거절(`GenerationFailedError`)처럼 평상시 상태인 오류는 보내지 않는다.
- 실제 오류를 잡아 `ApiError`로 다시 던질 때는 `{ cause: error }`를 넘긴다(`new ApiError(메시지, 500, undefined, { cause: error })`). Sentry가 원래 오류까지 보여 준다. Discord와 응답에는 `ApiError.message`만 가므로 원래 오류의 메시지를 문구에 이어 붙이지 않는다. 원래 오류에 개인정보가 실리면(SMTP 거절 응답의 받는 주소) 지운 사본을 넘기고 `console.error`에도 그 사본을 찍는다(`mailService`).
- 요청 안에서 건 타이머·콜백은 그 요청의 Sentry 맥락(사용자·breadcrumb·트레이스)을 물려받는다. 요청과 상관없는 백그라운드 작업(생성 워커 등)은 `runOutsideRequestScope`(`lib/sentry/scope.ts`) 안에서 돌린다.
- 개인정보 수집은 `constants/sentry.constants.ts`의 `SENTRY_DATA_COLLECTION`에서 모두 끈다. v11은 비워 두면 쿠키·요청 본문·지역 변수·DB 쿼리 값·AI 입출력까지 모으고, 여기에는 JWT 쿠키·비밀번호·프롬프트가 있다. 항목을 켜려면 먼저 사용자에게 묻는다.
- 사용자는 숫자 ID만 붙인다(`identifySentryUser`, `lib/sentry/user.ts`). 이메일·닉네임은 보내지 않는다. 요청 밖에서 도는 코드(워커 등)에서 보낼 때는 `captureException`의 `user`에 작업의 `userId`를 직접 넣는다.
- 세션 리플레이는 오류가 난 세션만 올리고, 글자·입력·이미지를 가리는 기본값(`maskAllText`·`maskAllInputs`·`blockAllMedia`)을 풀지 않는다. 녹화의 페이지 정보(`href`)는 쿼리를 지울 수 없어서, 민감한 쿼리가 붙은 주소를 지나간 문서에서는 리플레이를 올리지 않는다(`lib/sentry/replayPrivacy.ts`). 토큰·이메일 같은 값을 쿼리로 받는 페이지를 새로 만들면 `SENSITIVE_QUERY_KEYS`에 키를 추가한다.
- 주소에 비밀이 있는 외부 호출은 span·breadcrumb에 주소가 실린다. 쿼리의 비밀은 `urlQueryParams: false`로 빠지지만, 경로에 비밀이 있는 주소(Discord 웹훅 `/api/webhooks/<id>/<token>`)는 `lib/sentry/outgoingRequests.ts`에서 계측을 뺀다. 그런 주소를 새로 부르면 여기에 추가한다.
- 서버 SDK는 `instrumentation.ts`에서 워커 설정보다 먼저 켠다. 워커를 끈 프로세스도 오류를 보내야 한다.
- Sentry는 `NEXT_PUBLIC_SENTRY_DSN`(공개 값, 비면 SDK가 꺼진다), `SENTRY_AUTH_TOKEN`(비밀, 빌드의 소스맵 업로드용), `SENTRY_ORG`·`SENTRY_PROJECT`를 쓴다. 테스트(`vitest.config.mts`의 `SAFE_ENV`, `e2e/env.ts`)에서는 DSN과 토큰을 빈 값으로 덮는다.
