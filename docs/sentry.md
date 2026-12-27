# Sentry 에러 모니터링

운영에서 난 예상하지 못한 오류를 Sentry로 모은다. 같은 오류는 하나의 이슈로 묶이고, 몇 번 났는지·어느 배포(release)부터 났는지·스택이 원본 코드 몇째 줄인지를 볼 수 있다. Discord 에러 채널은 그대로 둔다. Discord는 바로 알림을 받는 용도이고, Sentry는 모아서 분석하는 용도다.

SDK는 `@sentry/nextjs` 11이다. 10 이하와 옵션 이름이 많이 다르므로(`sendDefaultPii` → `dataCollection`, `enableLogs` 없음, `withSentryConfig`는 `@sentry/nextjs/config`에서 가져옴) 인터넷 예제를 옮길 때는 버전을 확인한다.

## 어디서 잡히나

| 오류가 난 곳 | 잡는 곳 |
|---|---|
| API 라우트(`app/api/**/route.ts`) | `errorHandler`(`lib/errors/errorHandler.ts`)가 `captureUnexpectedError`로 보낸다. 라우트가 오류를 모두 잡아 JSON으로 돌려주므로 Next의 오류 훅에는 닿지 않는다. 오류를 잡아 리다이렉트로 끝내는 카카오·Google 로그인 콜백도 `captureUnexpectedError`를 직접 부른다. 콜백의 OAuth 환경 변수 누락과 카카오 토큰·사용자 정보 요청 실패는 `kakaoAuthService.reportProblem`이 보낸다(`area: kakao-login`, HTTP 상태와 `error`·`error_code`만 담는다). Google은 환경 변수 누락, 토큰 요청 실패, 쓸 수 없는 ID 토큰을 `googleAuthService.reportProblem`이 보낸다(`area: google-login`, HTTP 상태와 `error`만 담는다). |
| 서버 컴포넌트 렌더링·서버 액션·proxy | `instrumentation.ts`의 `onRequestError = Sentry.captureRequestError`. Next가 잡히지 않은 오류를 넘겨준다. |
| 브라우저(클라이언트 컴포넌트) | `instrumentation-client.ts`의 SDK가 잡히지 않은 오류와 Promise 거부를 자동으로 보낸다. 오류 경계(`app/[locale]/error.tsx`, `app/global-error.tsx`)에 걸린 오류는 직접 보낸다. |
| 생성 워커·클라우드 실행기 | `imageJobWorker`·`cloudJobRunner`의 "예상하지 못한 오류" 분기에서 보낸다. `area: image-job`, `model` 태그와 작업의 사용자 ID가 붙는다. 로컬 실행기가 원문으로 이어 가는 번역·편집 지시문 변환 실패도 `reportError`로 워커에 알려 같은 맥락으로 보낸다(4xx인 시간 초과는 거른다). 워커는 API 요청 안에서 `wake()`로 깨워지므로, 그 요청의 Sentry 맥락(사용자·breadcrumb·트레이스)을 끊고 돈다(`runOutsideRequestScope`, `lib/sentry/scope.ts`). |
| 그 밖에 잡히지 않은 Node 오류 | 서버 SDK가 `uncaughtException`·`unhandledRejection`을 자동으로 보낸다. |

## 보내지 않는 것

버그가 아닌 오류까지 보내면 진짜 문제가 묻히고 무료 요금제 한도도 금방 찬다.

- **4xx `ApiError`**: 잘못된 비밀번호, 크레딧 부족, 권한 없음처럼 사용자 쪽 문제다. 5xx `ApiError`(DB 조회 실패, Gemini·메일·Ollama 연결 실패, 프롬프트 필터 503)는 보낸다.
- **JSON이 아닌 요청 본문**: `readJsonBody`(`lib/http/requestBody.ts`)가 400 `ApiError`로 바꾼다. `request.json()`을 그대로 쓰면 500이 되어 보내지는데, 그 오류 메시지는 본문 앞부분(`"password=h"...`)을 담고, 누구나 깨진 본문으로 알림을 쏟아내 한도를 쓸 수 있다. 라우트에서 본문은 이 함수로 읽는다.
- **폼이 아닌 요청 본문**: 깨진 multipart나 잘못된 `Content-Type`도 같은 이유로 `readFormDataBody`(같은 파일)가 400 `ApiError`로 바꾼다. 본문을 두 번 읽은 것 같은 서버 코드 잘못은 그대로 500으로 보낸다.
- **10분 안에 다시 난 같은 서버 오류**: 외부 서비스가 안 될 때(프롬프트 필터 503, 집 AI 서버가 꺼져 Ollama 연결 실패 500)나 모든 요청에서 터지는 버그는 요청마다 같은 오류를 낸다. 다 보내면 월 한도(오류 5천 건)를 금방 써서 다른 오류가 들어가지 못한다. 서버의 `beforeSend`(`createRepeatedEventThrottle`, `lib/sentry/throttle.ts`)가 종류와 메시지가 같은 오류를 10분(`SENTRY_REPEAT_WINDOW_MS`)에 한 번만 보낸다. 그래서 Sentry의 발생 횟수는 실제보다 적고, 횟수는 Discord에서 본다. SDK의 `dedupeIntegration`은 바로 앞 이벤트와 같을 때만 거르므로 다른 요청이 섞이면 막지 못한다.
- **트랜잭션 충돌(P2034)**: 다시 하면 되는 오류라 409로 바꿔 돌려주기만 한다.
- **카카오 인가 코드 재사용·만료(KOE320)**: 콜백 주소를 새로 고치면 나는 평범한 실패다. 같은 `invalid_grant`라도 redirect_uri 불일치(KOE303)는 설정 문제라 보내므로 `error_code`로 가른다(`kakaoAuthService.tokenFailureProblem`).
- **Google 인가 코드 재사용·만료(`invalid_grant`)**: 위와 같은 이유로 보내지 않는다. Google은 redirect_uri 불일치·시크릿 오류에 다른 `error` 값(`redirect_uri_mismatch`, `invalid_client`)을 쓰므로 `error`로 가른다(`googleAuthService.tokenFailureProblem`). state가 맞지 않는 콜백(다른 브라우저가 시작했거나 같은 콜백을 다시 연 경우)도 토큰을 요청하지 않고 돌려보내기만 한다.
- **AI 서버 꺼짐(`LocalServerUnavailableError`)·생성 거절(`GenerationFailedError`)**: 집 AI 서버는 늘 켜져 있지 않아서 평상시 상태다.
- **오류 경계의 서버 오류 사본**: 서버에서 난 오류가 `error.tsx`까지 내려오면 메시지를 지운 사본(`digest`만 있음)이 된다. 원본은 서버의 `onRequestError`가 이미 보냈으므로 `digest`가 있으면 보내지 않는다. 서버 컴포넌트에서 일부러 오류를 던져 보니 서버 이벤트 1건(원본 메시지와 라우트 포함)만 들어왔다.

페이지나 서비스가 오류를 잡아서 처리하면 Sentry에 가지 않는다. 예를 들어 랜딩 페이지는 DB 조회가 실패해도 오류를 잡고 200으로 그린다. 오류를 잡아서 삼키는 코드를 새로 만들 때, 그 오류가 버그라면 `captureUnexpectedError(error)`를 부른다(4xx는 알아서 거른다). 잡지 않고 던지면 위 표의 경로가 알아서 보낸다.

## 보내는 데이터

원칙은 **Sentry에는 "어디서·언제·몇 명에게"를 남기고, "무슨 내용이었나"는 ID로 DB에서 찾는다**이다. 생성 작업 오류에는 작업 번호가, 모든 이벤트에는 사용자 번호가 붙으므로 프롬프트 같은 내용은 `ImageJob`·`User`에서 본다.

v11은 옵션을 비워 두면 쿠키·헤더·요청 본문·스택의 지역 변수·DB 쿼리 값·AI 입출력까지 모은다. 이 앱에서는 그 안에 JWT 쿠키, 로그인·탈퇴 요청의 비밀번호, 이메일, 프롬프트가 있으므로 `constants/sentry.constants.ts`의 `SENTRY_DATA_COLLECTION`에서 모두 끈다. 보내는 것은 오류 메시지, 스택, 요청 메서드와 경로, 사용자 번호, User-Agent, 런타임·OS 정보, 오류가 난 세션의 가려진 화면 녹화다.

| 끈 것 | 끈 이유 |
|---|---|
| 요청 본문 | 로그인·가입·탈퇴의 비밀번호와 프롬프트·댓글이 들어 있다. |
| 스택의 지역 변수 | 운영 서버 코드는 압축되어 변수 이름이 바뀌므로 `password` 같은 이름으로 걸러 낼 수 없다. |
| DB 쿼리 값 | 쿼리 문장은 남는다. 빠지는 것은 이메일·비밀번호 해시 같은 바인딩 값이다. |
| AI 입출력 | 프롬프트와 생성 결과다. 작업 번호로 DB에서 본다. |
| 쿠키 | JWT뿐이다. 로그인했는지는 사용자 번호로 안다. |

- **사용자 번호**: `identifySentryUser`(`lib/sentry/user.ts`)가 숫자 ID만 붙인다. 이메일·닉네임은 보내지 않는다. 서버는 인증을 통과할 때(`getUserIdFromCookie`, 토큰 갱신), 브라우저는 `AuthProvider`가 사용자를 알게 될 때 붙인다. 요청 밖에서 도는 워커·클라우드 실행기는 작업의 `userId`를 직접 넣는다. 이슈마다 영향받은 사용자 수가 나오고, 문의한 사용자의 오류를 찾을 수 있다. `userInfo: false`는 SDK의 자동 수집과 IP만 막고 직접 붙인 ID는 막지 않는다.
- 헤더는 User-Agent만 남긴다. Sentry가 이 값으로 브라우저·OS를 알아낸다.
- 주소의 쿼리는 지운다. 카카오·Google 로그인 콜백의 `?code=`나 Gemini 호출의 `?key=`처럼 값 자체가 비밀인 쿼리가 있다. SDK가 만드는 span·breadcrumb에는 `urlQueryParams: false`가 적용되지만, Next가 직접 만드는 요청 span의 `http.target`에는 적용되지 않아서 `beforeSendSpan`(`lib/sentry/stripUrlQuery.ts`)으로 따로 지운다.
- Discord 웹훅 호출은 계측하지 않는다(`lib/sentry/outgoingRequests.ts`). 웹훅 토큰이 쿼리가 아니라 경로(`/api/webhooks/<id>/<token>`)에 있어서, 그대로 두면 fetch span의 `url.full`·`url.path`에 실린다. 경로에 비밀이 있는 외부 주소를 새로 부르면 여기에 추가한다.
- 사용자 정보(`userInfo`)를 끄면 SDK가 Sentry에 접속 IP를 추론하지 말라고(`infer_ip: never`) 보낸다.

### 세션 리플레이

브라우저 오류가 났을 때 그 직전 화면 기록을 함께 올린다. SDK가 최근 기록을 메모리에 들고 있다가 오류가 나면 올리고, 그 뒤로는 그 세션을 이어서 녹화한다(`replaysOnErrorSampleRate: 1.0`). 오류가 없는 세션은 녹화하지 않는다(`replaysSessionSampleRate: 0`). 무료 요금제는 한 달 50개이고, 다 쓰면 그달 남은 기간에는 오류 이벤트만 들어온다.

- 모든 글자·입력값은 별표로 가리고 이미지·영상은 막는다. SDK 기본값(`maskAllText`·`maskAllInputs`·`blockAllMedia`가 `true`)이고, 화면에 프롬프트·생성 이미지·이메일이 나오므로 풀지 않는다. 클릭 위치, 화면 구조, 페이지 이동만 보인다.
- 네트워크 요청은 주소·상태만 남는다. 본문·헤더는 `networkDetailAllowUrls`를 주지 않는 한 남지 않는다.
- 녹화 안의 주소(페이지 이동·요청 기록)와 리플레이의 방문 주소 목록(`urls`)에서는 쿼리를 지운다(`lib/sentry/replayPrivacy.ts`).
- 녹화 안의 **페이지 정보(rrweb Meta 이벤트의 `href`)는 SDK가 고칠 수 있는 지점이 없어 쿼리가 그대로 남는다**. `beforeAddRecordingEvent`는 Sentry가 넣는 기록에만 적용된다. 그래서 민감한 쿼리(`token`·`email`·`code`, `SENSITIVE_QUERY_KEYS`)가 붙은 주소를 지나간 문서에서는 리플레이를 올리지 않는다(`createReplayUrlGuard`). 메일 인증 링크(`?token=`)와 가입·로그인 뒤 인증 안내 페이지(`?email=`)가 여기에 걸린다. 그 문서에서도 오류 이벤트는 그대로 간다.
  - **그런 주소로 바로 들어온 문서**(메일 링크, 새로 고침)는 SDK를 켜기 전에 주소를 보고 리플레이 연동을 아예 붙이지 않는다. 켠 뒤에 멈추는 것으로는 늦다. 오류 뒤 녹화를 이어 가던 세션은 새로 고친 페이지에서 곧바로 녹화를 다시 시작하는데, 켠 직후의 `stop()`은 아직 시작 전이라 듣지 않아 이메일이 실려 올라가는 것을 확인했다.
  - **화면 안 이동으로 들어가면**(`router.push`) `onRouterTransitionStart`에서 본다. 그 뒤로는 오류가 나도 모아 둔 기록을 올리지 않고(`beforeErrorSampling`), 이미 녹화를 이어 가는 중이면 그 자리에서 멈추고 버퍼는 버린다.
  - 민감한 값을 쿼리로 받는 페이지를 새로 만들면 `SENSITIVE_QUERY_KEYS`에 키를 추가한다.
- 브라우저 JS가 리플레이 때문에 약 62KB(gzip 약 21KB) 늘어난다. `.next/static/chunks` 전체 크기를 리플레이를 넣고 뺀 빌드로 비교한 값이다.

### 확인한 방법과 범위

운영과 같은 standalone 빌드를 띄우고 DSN을 이 PC의 가짜 수신 서버로 돌려, SDK가 보내는 envelope를 그대로 받아 표식 문자열을 찾았다.

- 쿠키·`Authorization` 헤더·비밀번호·이메일·`?code=`를 실은 깨진 로그인 요청 40번: 이벤트·서버 span 어디에도 없었다(처음에는 `http.target`에 쿼리가 남아 `beforeSendSpan`을 추가했다).
- Discord 주소를 표식 주소로 바꾸고 웹훅을 60번 보냄: 처음에는 fetch span에 웹훅 토큰이 남았고, 계측에서 뺀 뒤에는 없었다. Discord 전송 자체는 그대로 된다.
- `?key=`가 붙은 서버 fetch: span의 `url.full`과 breadcrumb의 `url`에서 쿼리가 빠졌다.
- 쿠키가 있는 브라우저에서 낸 오류: 이벤트에 쿠키와 쿼리가 없고, 헤더는 User-Agent만 남았다.
- 브라우저가 만드는 span은 트레이스 10% 표본에 걸리지 않아 직접 보지 못했다. 브라우저 fetch span도 같은 `urlQueryParams` 필터를 거치는 것은 SDK 코드로 확인했다.

사용자 번호와 리플레이는 `next dev`를 이 PC의 로컬 DB(읽기만)에 붙여 브라우저로 확인했다. 운영 빌드(standalone)에서는 확인하지 않았다. 페이지가 보내는 `/api` 쓰기 요청(출석 지급 등)과 바깥 요청은 막았다. 인증 안내 페이지는 로그인한 상태면 proxy가 `/explore`로 돌려보내므로, 리플레이 보호 장치는 실제 흐름과 같은 로그아웃 상태에서 그 주소에 머문 채로 확인했다.

- 로그인한 상태의 브라우저 오류와 API 500: 둘 다 `user.id`만 붙었고 이메일·닉네임·토큰·댓글 본문은 없었다. 바로 다음 익명 요청의 500에는 사용자가 붙지 않았다(요청끼리 섞이지 않는다).
- 생성 페이지에서 프롬프트를 입력한 뒤 낸 오류: 리플레이가 오류와 연결되어 올라갔고, 입력한 프롬프트와 닉네임은 녹화에서 별표로 가려졌다.
- `?email=` 페이지로 바로 들어와 낸 오류: 오류 이벤트만 가고 리플레이는 올라가지 않았다. 들어온 주소를 확인하는 줄을 빼면 리플레이에 이메일이 남았다.
- 화면 안 이동으로 `?email=` 페이지에 들어간 뒤 낸 오류: 리플레이는 올라가지 않았고, 오류 이벤트의 breadcrumb에도 이메일이 없었다. `onRouterTransitionStart`의 확인을 빼면 리플레이에 이메일이 남았다.
- 오류로 녹화를 이어 가는 중에 화면 안 이동으로 들어감: 그 뒤로 새 녹화가 올라가지 않았다.
- 오류로 녹화를 이어 가는 탭에서 `?email=` 페이지를 새로 로드: 처음 만든 장치(켠 뒤 `stop()`)로는 이메일이 실려 올라갔고, 연동을 아예 붙이지 않게 고친 뒤에는 올라가지 않았다.

무엇을 켜려면 같은 방법으로 다시 확인한다.

## 설정 파일

| 파일 | 하는 일 |
|---|---|
| `instrumentation-client.ts` | 브라우저 SDK 초기화. Next가 앱 코드보다 먼저 실행한다. 페이지 이동을 트레이스로 남기는 `onRouterTransitionStart`도 내보낸다. |
| `sentry.server.config.ts` | Node 서버 SDK 초기화. `instrumentation.ts`의 `register()`가 워커 설정보다 먼저 불러온다(워커를 끈 프로세스도 오류를 보낸다). |
| `instrumentation.ts` | 서버 SDK를 켜고 `onRequestError`를 내보낸다. |
| `next.config.ts` | `withSentryConfig`. 빌드할 때 소스맵을 올리고 릴리스를 만든다. |
| `constants/sentry.constants.ts` | 두 SDK가 같이 쓰는 데이터 범위·environment·트레이스 비율. |
| `lib/sentry/` | 보내기 전에 주소의 쿼리를 지우는 함수, 계측에서 뺄 외부 주소, 사용자 번호 붙이기, 리플레이 보호 장치. |

edge 런타임 설정(`sentry.edge.config.ts`)은 두지 않는다. `runtime = "edge"`인 라우트가 없고, `proxy.ts`도 Node에서 돈다(빌드 결과 `.next/server/functions-config-manifest.json`의 `/_middleware`가 `"runtime": "nodejs"`). edge 라우트를 만들면 같이 추가한다.

## 환경 변수

| 변수 | 쓰는 곳 | 비밀 |
|---|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | 서버·브라우저 SDK. 비면 SDK가 아무것도 보내지 않는다. 빌드할 때 브라우저 코드에 박힌다. | 아니다. 어차피 브라우저에 공개된다. |
| `SENTRY_AUTH_TOKEN` | `next build`의 소스맵 업로드·릴리스 생성. 없으면 업로드를 건너뛰고 빌드는 성공한다. | 비밀이다. |
| `SENTRY_ORG`, `SENTRY_PROJECT` | 업로드할 조직·프로젝트의 slug. `SENTRY_ORG`는 운영 서버가 실행 중에도 읽어 Discord 메시지의 Sentry 링크를 만든다. 없으면 링크 없이 보낸다. | 아니다. |

- 로컬은 `.env.local`에 `NEXT_PUBLIC_SENTRY_DSN`만 넣으면 된다. `next dev`는 소스맵을 올리지 않는다. 개발 서버의 오류는 environment가 `development`로 들어가므로 Sentry 화면에서 걸러 본다.
- 운영은 `~/.env.next`에 네 개를 모두 넣는다. 배포 워크플로가 빌드 전에 이 파일을 읽고, `NEXT_PUBLIC_*`는 `.env.production`으로도 옮긴다. 워크플로는 고칠 필요가 없다.
- Vitest(`vitest.config.mts`의 `SAFE_ENV`)와 E2E(`e2e/env.ts`)는 DSN과 토큰을 빈 값으로 덮는다. 테스트 오류가 Sentry로 가지 않는다.

## 처음 설정하기

1. sentry.io에 가입하고 플랫폼을 **Next.js**로 골라 프로젝트를 만든다.
2. 프로젝트 설정의 **Client Keys (DSN)**에서 DSN을 복사해 `.env.local`의 `NEXT_PUBLIC_SENTRY_DSN`에 넣고 개발 서버를 다시 띄운다.
3. 조직 설정에서 **Organization Auth Token**을 만든다. 소스맵 업로드와 릴리스 생성에 쓴다.
4. 서버의 `~/.env.next`에 DSN, 토큰, 조직 slug, 프로젝트 slug를 넣는다.
5. 서버의 시스템 Node(`/usr/bin/node`)가 24인지 확인한다. 빌드와 PM2가 이 Node 하나를 같이 쓴다(`@sentry/nextjs` 11의 최소 버전은 20.19). vitest 5 때문에 `@types/node`가 22라서, Node 22에만 있는 API를 써도 타입 검사가 통과한다.
6. 프로젝트 설정의 보안·개인정보 항목에서 IP 주소 저장 막기를 켜 두면 SDK 설정이 바뀌어도 IP가 남지 않는다.

## 확인하기

- **로컬**: DSN을 넣은 개발 서버에서 브라우저 콘솔이 아닌 앱 코드에서 오류를 낸다(개발자 도구 콘솔에서 던진 오류는 잡히지 않는다). 예를 들어 버튼의 `onClick`에서 `throw new Error("Sentry 테스트")`를 하고 누른 뒤 Sentry의 Issues에서 본다. 확인했으면 코드를 되돌린다.
- **서버**: 깨진 JSON은 400이라 보내지 않는다. 서버 쪽은 API 라우트에 임시로 `throw new Error("Sentry 테스트")`를 넣고 불러 본 뒤 되돌린다.
- 똑같은 오류를 연달아 내면 두 번째부터는 SDK의 `dedupeIntegration`이 버린다. 서버는 같은 오류(종류와 메시지가 같음)를 10분에 한 번만 보낸다(아래 "보내지 않는 것"). 하나만 들어와도 정상이다.
- **소스맵**: 운영 빌드 로그에 업로드 결과가 나온다(배포 워크플로는 `CI=true`라 로그를 숨기지 않는다). Sentry 이슈의 스택이 `.ts`/`.tsx` 원본 줄로 보이면 된다.

## 알림

무료 요금제는 Sentry가 메일로만 알린다(Slack·Discord 연동은 Team 요금제부터). 그래서 두 갈래로 나눈다.

| 받는 곳 | 무엇이 오나 | 어떻게 |
|---|---|---|
| Discord 에러 채널 | 운영의 4xx(401·429 제외)·5xx `ApiError`, 원인을 알 수 없는 500, 생성 작업의 예상하지 못한 오류 | 앱이 직접 보낸다(`errorHandler`, `imageJobWorker`, `cloudJobRunner`). Sentry로 보낸 오류면 끝에 `Sentry: <링크>`가 붙는다(`withSentryLink`, `lib/sentry/eventLink.ts`). |
| 메일 | Sentry 알림 규칙에 걸린 이슈 | 아래처럼 `production`만 걸러 받는다. |
| 없음 | 개발 환경(`development`) 오류 | Discord는 `NODE_ENV=production`일 때만 보내고, 메일은 알림 규칙이 거른다. |

- 링크는 `https://<조직>.sentry.io/issues/?query=<이벤트 ID>`다(이슈 검색에 이벤트 ID를 넣는 방식). Sentry 문서에 이 형식이 나와 있지 않으니 열리지 않게 되면 `buildSentryEventUrl`만 고친다.
- 4xx `ApiError`는 Sentry로 보내지 않으므로 링크 없이 문구만 간다.
- 원인을 알 수 없는 500은 오류 종류(`TypeError` 등)만 보낸다. 메시지가 입력값을 담을 수 있고(Prisma 검증 오류는 쿼리 인자를 그대로 찍는다) 길이도 제각각이라 Discord 한도(2000자)를 넘길 수 있다. 자세한 내용은 링크에서 본다.
- SDK가 이벤트를 버린 경우(같은 오류가 연달아 남, 10분 안에 같은 오류가 또 남, 한도 초과)에도 이벤트 ID는 나오므로 링크가 붙는다. 그때 링크를 열면 아무것도 나오지 않는다. 앞의 같은 오류를 보면 된다.

### 메일 알림을 운영에만 걸기

Sentry 문서(Monitors and Alerts, 2026-12-04 기준) 순서다.

1. **Monitors → Alerts**에서 **Create Alert**를 누른다.
2. **Select a Source**: "Alert on all issues in selected projects"를 고르고 이 프로젝트를 고른다.
3. **Filter Issues by Environment**: 기본값 All Environments를 `production`으로 바꾼다. 목록에 `production`이 없으면 운영에서 이벤트가 한 번도 안 들어온 것이니 첫 배포 뒤에 다시 한다.
4. **When**: "A new issue is created"를 고른다. 해결했던 오류가 다시 나는 것도 받으려면 "An issue escalates"를 더한다.
5. **Then**: **Notify on preferred channel** → **a Member**로 자기 자신을 고른다. 무료 요금제에서는 메일로 간다.
6. 이름을 붙이고 **Create Alert**로 저장한다.
7. **Monitors → Alerts** 목록에 프로젝트를 만들 때 생긴 기존 규칙이 있으면 열어서 끄거나, 3번처럼 environment를 `production`으로 바꾼다. 그대로 두면 개발 오류도 메일로 온다.

## 무료 요금제(Developer)

sentry.io 가격 페이지(문서 2026-12-04 기준)의 한 달 포함량은 오류 5천 건, span 500만 개, 리플레이 50개, 로그 5GB다. 사용자 1명, 데이터 보관 30일, 알림은 메일만 된다. 한도를 넘은 데이터는 받지 않는다고 문서에 나오며, 무료 요금제에서 추가 요금이 붙는지는 페이지에 분명하지 않다. 4xx와 평상시 오류를 보내지 않는 것도 이 한도 때문이다.

## 알아 둘 것

- 운영 트레이스는 요청의 10%만 남긴다(`SENTRY_TRACES_SAMPLE_RATE`). 오류 이벤트는 이 값과 상관없이 모두 보낸다.
- 서비스가 실제 오류(Prisma·fetch·메일)를 잡아 5xx `ApiError`로 다시 던질 때 `{ cause: error }`를 넘긴다. 기본 연동 `linkedErrorsIntegration`이 원래 오류의 종류·메시지·스택을 같은 이벤트에 앞쪽 예외로 붙인다(최대 5단계). Discord와 응답에는 `ApiError.message`만 간다. 원래 오류의 메시지에 개인정보가 실리면(SMTP 수신 거절 응답의 받는 주소) 지운 사본을 담고 `console.error`에도 그 사본을 찍는다(`mailService`). console 출력도 breadcrumb로 가기 때문이다. 10분 제한의 열쇠는 마지막 예외(던진 `ApiError`)라서, 문구가 같으면 원인이 달라도 10분 안에는 첫 건만 간다.
- 브라우저용 소스맵은 빌드 결과에서 지운다(`sourcemaps.delete: true`). 남으면 `.next/static`으로 원본 코드가 공개된다. 토큰이 없어 올리지 못한 빌드에서도 지운다. 서버용 소스맵(`.next/server`)은 공개 경로가 아니라 남는다.
- 광고 차단기는 브라우저에서 sentry.io로 가는 요청을 막는다. 그런 사용자의 브라우저 오류는 빠진다. 필요하면 SDK의 `tunnel` 옵션(브라우저 `tunnel: true` + 서버 `serveTunnelIntegration()`)으로 같은 도메인을 거쳐 보낸다.
- Windows에서 `npm run build`를 하면 "Failed to copy traced files ... `[externals]_node:inspector_….js`" 경고가 2건 난다. 청크 파일 이름의 `:`를 Windows 파일 시스템이 다루지 못해 standalone 폴더로 복사하지 못한 것이다. 같은 코드에서 Sentry 변경만 뺀 빌드에서는 나지 않았으므로 Sentry가 불러오는 `node:inspector` 때문이다. Linux는 파일 이름에 `:`를 쓸 수 있어 운영 빌드에서는 나지 않을 것으로 본다(Linux에서는 확인하지 않았다). 빌드는 성공하고, 이 PC의 standalone으로 로그인 API·페이지를 확인할 때도 지장이 없었다.
