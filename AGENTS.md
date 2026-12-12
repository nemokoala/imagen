# AGENTS.md — ImageGen Project

AI 이미지 생성 플랫폼. 다중 AI 모델 지원, 소셜 기능(좋아요/댓글), 크레딧 기반 사용량 관리, 실시간 알림, 관리자 대시보드를 포함한다.

---

## 기술 스택

- **Framework**: Next.js (App Router), React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4, shadcn/ui, Radix UI, Framer Motion
- **DB**: MySQL + Prisma ORM (client at `lib/generated/prisma`)
- **State**: Zustand (클라이언트), TanStack Query v5 (서버 상태)
- **Auth**: JWT (HTTP-only 쿠키) + Kakao OAuth2
- **AI 모델**: DALL-E 3, Google Imagen (Gemini), Stable Diffusion XL, Nano Banana, Z-Image, Qwen Image 2.1
- **Notifications**: Firebase Cloud Messaging (FCM) + Web Push
- **Logging**: Discord Webhook (일반/에러 채널 분리)
- **Error monitoring**: Sentry (`@sentry/nextjs` 11)

## 작업 규칙

### 커밋

- 커밋 메시지는 **한국어**로 쓴다. 제목은 `<type>: <요약>` 한 줄이고 끝에 마침표를 찍지 않는다.
  - `type`은 `feat`(기능), `fix`(버그), `refactor`(동작 그대로 구조 변경), `chore`(설정·의존성·생성물), `docs`(문서), `test`(테스트) 중 하나다.
  - 예: `feat: 프로필에 생성 요청 기록 탭 추가`, `fix: 액세스 토큰 만료 시 쇼케이스 좋아요 상태가 꺼져 보이는 문제 수정`
- 설명이 필요하면 제목 다음 빈 줄 뒤에 본문을 한국어로 쓴다. 무엇을 바꿨는지보다 **왜** 바꿨는지를 남기고, 목록은 `- `로 쓴다.
- 한 커밋에는 한 가지 변경만 담는다. 작업 트리에 사용자가 하던 다른 변경이 있으면 `git add <경로>`로 내 변경만 담는다.
- Prisma 스키마를 바꾼 커밋에는 마이그레이션 폴더와 `lib/generated/prisma`를 함께 넣는다(생성된 클라이언트도 git이 추적한다).
- 이미 푸시한 커밋은 다시 쓰지 않는다. amend·rebase·강제 푸시는 푸시 전 내 커밋에만 쓴다.

### 푸시와 배포

- `main`에 푸시하면 `.github/workflows/deploy.yml`이 곧바로 운영에 배포하고 `prisma migrate deploy`까지 실행한다. 커밋·푸시는 요청받았을 때만 하고, 푸시하면 운영에 나간다는 점을 먼저 알린다.
- 배포 워크플로는 의존성 설치 뒤 마이그레이션 전에 `npm run lint`를 돌린다. lint 오류가 있으면 배포가 멈춘다.
- `main`에 강제 푸시하지 않는다.
- 운영 DB와 운영 서버에는 직접 손대지 않는다. 스키마 변경은 마이그레이션 파일로만 내보낸다.

## 코드 구조와 관례

- **API 라우트**(`app/api/**/route.ts`)는 얇게 둔다. `export const runtime = "nodejs"`를 두고, 인증은 `authService.getUserIdFromCookie(await cookies())`, 관리자 API는 `checkAdminRole()`(`lib/server-utils.ts`)로 한다. 실패는 `throw new ApiError(메시지, 상태, 코드)`로 던지고 `catch`에서 `errorHandler(error)`를 돌려준다.
  - `route.ts`에는 HTTP 메서드 핸들러(`GET`·`POST` 등)와 설정(`runtime` 등)만 두고 도우미 함수를 만들지 않는다. 판단·파일 처리 같은 로직은 서비스로 옮기고, 라우트는 서비스 결과로 응답만 만든다.
- **비즈니스 로직**은 `lib/services/<도메인>/<이름>Service.ts`에 객체 리터럴(`export const xService = { ... }`)로 둔다.
- **클라이언트 데이터**는 `queries/<도메인>/`의 TanStack Query 훅으로 가져온다. 요청은 `FetchUtil`(`lib/Fetch.util.ts`, 401이면 토큰을 갱신해 한 번 재시도)을 쓴다.
  - 페이지가 뜰 때(마운트 `useEffect` 등) 서버 액션(`"use server"`)을 부르지 않고 API 라우트를 `fetch`한다. 서버 액션은 응답이 올 때까지 Next 라우터 상태를 바꿔 두어, 서버 컴포넌트 오류로 `app/error.tsx`를 그리는 렌더와 겹치면 운영 빌드에서 오류 화면 대신 React #310으로 화면이 빈다. `e2e/page-load.spec.ts`가 로드 중 서버 액션 요청을 막는다.
- 타입은 `types/*.interfaces.ts`, 상수는 `constants/*.constants.ts`에 둔다. 로컬 모델인지는 `isLocalModel()`·`LOCAL_MODELS`(`constants/model.constants.ts`)로 판별하고, 모델 비교를 여러 곳에 늘어놓지 않는다.
- 사용자에게 보이는 문구·에러 메시지와 코드 주석은 한국어로 쓴다. 주석에는 코드가 왜 그렇게 생겼는지를 적는다.
- **색은 디자인 토큰으로만 쓴다.** `bg-destructive`, `text-success`, `text-muted-foreground`처럼 `styles/tokens.css`의 의미 토큰을 쓰고, `bg-red-500` 같은 팔레트 클래스, `bg-[#…]` 같은 임의 색, 원시 토큰(`--palette-*`) 직접 참조는 쓰지 않는다(ESLint `no-restricted-syntax`가 막는다).
  - 맞는 역할이 없으면 토큰을 추가한다. 순서는 원시 → 의미(`:root`·`.dark`) → `@theme inline`이고, `docs/design-system.md` 표에도 적는다.
  - 색 때문에 `dark:`를 쓰지 않는다. 늘 어두운 영역은 컨테이너에 `dark` 클래스를 붙인다. shadcn 변형의 `dark:` 값을 덮을 때만 같은 접두사로 토큰을 쓴다.
  - 예외는 사진 위 `text-white`·`bg-black/*`, 사용자가 고르는 콘텐츠 색, 외부 브랜드 색(토큰으로 둔다)이다.
- `next.config.ts`에서 `reactCompiler: true`다. `react-hooks` 규칙을 `eslint-disable`로 끄지 않는다. 끄면 컴파일러가 그 컴포넌트를 최적화하지 않는다. 의존성 경고는 `useCallback` 등으로 맞춘다.
- 크레딧을 차감할 때는 잔액 확인과 차감을 한 문장으로 한다(`user.updateMany({ where: { id, credits: { gte: cost } }, data: { credits: { decrement: cost } } })`, `count === 0`이면 부족). 먼저 조회하고 나중에 깎으면 동시 요청에서 잔액이 음수가 될 수 있다.

## DB와 마이그레이션

- 스키마를 바꾸면 `prisma/migrations/<YYYYMMDDHHMMSS>_<설명>/migration.sql`을 만든다. SQL은 `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script`로 뽑을 수 있다.
- 로컬 Windows MySQL은 테이블명을 소문자(`notification`)로 보고하지만 운영 Linux MySQL은 대소문자를 구분한다. 뽑은 SQL의 테이블명을 Prisma 모델명(`Notification`, `ImageJob` 등)과 똑같이 고친 뒤 커밋한다.
- 로컬 적용은 `npx prisma migrate deploy` 다음 `npx prisma generate`다. Windows에서 `prisma generate`가 엔진 DLL 교체 오류를 내면 개발 서버를 종료한 뒤 다시 실행하고, 마이그레이션 상태와 새 컬럼 조회를 확인한다. 버전이 같으면 엔진은 바뀌지 않으므로 남은 `.tmp` 파일만 지워도 된다.

## 로컬 모델 생성 대기열

- 집 AI 서버(ComfyUI: Z-Image·Qwen, A1111: Stable Diffusion XL)는 늘 켜져 있지 않다. 로컬 모델의 생성(`POST /api/generate-image`)과 Qwen 편집(`POST /api/edit-image`)은 모두 `ImageJob` 테이블에 접수하고(202, `kind`가 `GENERATE`·`EDIT`), 워커가 서버가 켜지면 `id` 순서대로 한 건씩 처리한다. 워커 하나가 직렬로 돌기 때문에 GPU를 동시에 쓰지 않는다.
- 코드는 `lib/services/image/jobs/`에 있다.
  - `imageJobService`: 접수·조회·취소·환불
  - `imageJobWorker`: 처리 루프. `instrumentation.ts`에서 시작한다.
  - `localRunners`: 모델별 실행
  - `comfyClient`: ComfyUI 제출과 결과 대기
  - `localServer`: 에러 분류와 `localFetch`
  - `localHealth`: 서버 상태 캐시
  - `jobInputs`: 편집 입력 이미지 저장·읽기·삭제
  - `cloudJobRunner`·`cloudRunners`: 클라우드 모델 접수 즉시 실행과 공급자 호출(아래 "클라우드 모델 생성 요청")
  - `jobPromptEnhancer`: 실행할 때 프롬프트·편집 지시문 보정과 결과 저장·재사용(아래 "프롬프트 보정")
- 설계 배경, 상태 흐름, 실패 시나리오 표는 `docs/generation-requests.md`에 있다. 생성 요청의 동작(상태, 크레딧, 복구, 화면 추적)을 바꾸면 그 문서도 같이 고친다.
- 크레딧은 접수할 때 먼저 차감하고, 실패·취소·만료 때 상태 변경과 같은 트랜잭션에서 돌려준다. 생성 경로(로컬·클라우드 모두)에서 `updateUserCredit`을 다시 부르지 않는다.
- AI 서버 호출은 `localFetch`·`readLocalJson`·`readLocalBuffer`로 한다.
  - 서버에 닿지 않으면 `LocalServerUnavailableError`다. 작업을 대기열로 되돌린다.
  - 서버가 거절하거나 생성에 실패하면 `GenerationFailedError`다. 실패로 끝내고 환불하며, 메시지는 사용자에게 그대로 보인다.
- ComfyUI `prompt_id`는 `externalId`에 저장해 두고, 재시작 뒤에는 다시 제출하지 않고 이어서 기다린다. 작업 완료는 가져갈 때 늘린 `attempts`(펜싱 토큰)가 그대로일 때만 기록된다.
- 워커는 프로세스 하나에서만 돈다는 전제다(PM2 fork 1개). 같은 DB를 보는 프로세스가 더 있으면 하나만 남기고 나머지는 `IMAGE_JOB_WORKER_ENABLED=false`로 끈다.
- 실패·취소·만료 기록은 지우지 않는다. 별도 크레딧 거래 테이블이 없어서 환불했다는 근거가 이 기록뿐이다.
- 편집 입력(원본·참고·마스크)은 접수할 때 `UPLOAD_PATH/job-inputs/<uuid>/`에 저장하고 `ImageJob.inputs`에 파일 이름만 둔다. 배포 때 앱 폴더가 바뀌므로 생성 이미지와 같은 `UPLOAD_PATH` 아래에 둔다.
  - 작업이 끝나면(완성·실패·취소·만료) 입력 파일을 지운다. 대기열로 되돌릴 때는 남긴다. 지우지 못하고 남은 폴더는 워커가 한 시간마다 정리한다.
  - `ImageJob.model`은 `Qwen-Image-2.1` 그대로 둔다. 갤러리에 저장하는 이미지 모델명만 `Qwen-Image-2.1-Edit`다. 작업 모델을 바꾸면 헬스체크·크레딧·모델 켜짐 확인이 모두 빗나간다.
  - 지시문 번역과 ComfyUI 업로드는 AI 서버가 켜져 있어야 하므로 실행할 때 한다. `<imageN>` 슬롯 검증처럼 사용자가 고칠 수 있는 오류는 접수할 때 막는다.
  - 편집 결과는 원본 비율을 그대로 따른다. 자르거나 정해진 비율로 맞추지 않는다. 접수할 때는 `ratio`를 1:1로 두고, 완성할 때 실제 크기를 `size`에, 1:1·9:16·16:9 중 가장 가까운 값을 `ratio`에 넣는다(`closestRatio`).
  - 그래서 `ratio`는 갤러리 비율 필터용 분류일 뿐이다. 3:4 사진은 "9:16"으로 걸러진다. 이미지 틀(갤러리 카드·상세·생성 결과)은 `ratio`가 아니라 `size`로 잡는다(`parseAspectRatio`). 생성 페이지는 결과가 나오기 전에는 원본 비율로 틀을 그린다.
- **클라우드 모델 생성 요청**: 클라우드 모델(외부 API로 생성하는 DALL-E 3·Google Imagen·Nano Banana, `CLOUD_MODELS`)도 `ImageJob`에 생성 요청으로 기록하고 202로 응답한다. 화면이 작업 상태를 조회하므로 생성 중에 새로고침해도 진행 상황과 결과가 이어지고, 실패 기록이 환불 근거로 남는다.
  - 대기열에 세우지 않는다. 접수할 때 RUNNING(시도 1회)으로 만들고, 요청을 받은 프로세스가 `cloudJobRunner`로 바로 실행한다. GPU를 쓰지 않으니 직렬로 돌 이유가 없고, 로컬 작업 뒤에 세우면 몇 초면 끝날 생성이 수십 분 밀린다. 워커는 클라우드 작업을 가져가지 않고, 대기 순번도 로컬 모델 작업끼리만 센다.
  - 공급자 호출에서 난 오류는 모두 `GenerationFailedError`로 바꿔 실패로 끝내고 환불한다.
  - 끊긴 클라우드 작업(재시작 때 `recoverInterrupted`, 응답 없음 `recoverStale`)은 대기열로 되돌리지 않고 실패로 끝내 환불한다. ComfyUI의 `prompt_id`처럼 이어 받을 ID가 없어서 다시 호출하면 비용을 두 번 내기 때문이다.
  - 실행 중인 클라우드 작업은 진행 메시지를 갱신하지 않는다. 그래서 프롬프트 보정 시간과 호출 제한 시간(`cloudRunners`의 `CLOUD_TIMEOUT_MS` 3분, OpenAI 재시도 1회)을 합쳐도 워커의 `STALE_RUNNING_MS`(15분)보다 충분히 짧게 둔다. 셋 중 하나를 바꾸면 이 관계를 지킨다.
  - 생성 페이지는 따라가던 작업 번호를 `sessionStorage`(`generate.trackedJobId`)에 두고, 새로고침하거나 다른 페이지에 다녀오면 요청 내용을 폼에 되살려 이어서 따라간다.
  - **하루 한도**: 관리자 **크레딧 비용 설정 → 클라우드 생성 한도**가 `credit_settings.cloudDailyLimit`을 바꾼다(기본 5, `null`이면 제한 없음, 0이면 막음). 세 모델을 합쳐 KST 하루(`kstDayStart`)에 접수한 클라우드 작업 중 성공·진행 중인 것만 센다. 실패해 환불한 작업은 세지 않는다.
  - 한도 확인은 접수 트랜잭션 안에서 설정 행을 `FOR UPDATE`로 잠근 뒤 센다. 잠그지 않으면 동시에 들어온 요청이 함께 통과한다(한도 1에 5건 동시 → 4건 접수로 확인했다). 설정 행 → 사용자 행 순서로 잠그고, 다른 트랜잭션이 이 순서를 뒤집지 않게 한다.
  - 한도 값과 사용량은 관리자 API(`/api/admin/cloud-limit`, `cloudLimitService`)로만 내보낸다. 공개 `/api/credit-settings`에는 넣지 않는다.
- `/api/uploads/[...path]`는 `images/`·`profiles/` 안의 파일만 내보낸다. 새 공개 폴더가 필요하면 `SERVED_DIRS`(`lib/services/upload/uploadService.ts`)에 추가하고, 내부용 파일은 그 밖에 둔다.
- 환경 변수(모두 선택)는 다음과 같다.

| 변수 | 기본값 |
|---|---|
| `IMAGE_JOB_TTL_HOURS` | 72 |
| `IMAGE_JOB_MAX_PER_USER` | 5 |
| `IMAGE_JOB_MAX_TOTAL` | 100 |
| `IMAGE_JOB_MAX_ATTEMPTS` | 3 |
| `COMFY_JOB_MAX_WAIT_MS` | 30분 |
| `IMAGE_JOB_WORKER_ENABLED` | 켜짐(`false`로 끔) |

## 갤러리 썸네일

- 갤러리 카드(`ImageCard`)는 Next 이미지 최적화를 거치지 않고 미리 만든 썸네일을 그대로(`unoptimized`) 받는다. 서버 CPU가 약해서 스크롤할 때마다 원본 PNG를 변환하면 스켈레톤이 오래 남기 때문이다.
- 썸네일은 원본 옆의 `<원본 파일 이름>.thumb.webp`다(폭 640px, WebP 품질 80, `constants/image.constants.ts`). 코드는 `lib/services/image/thumbnailService.ts`에 있다.
  - `saveImageBufferToFileSystem`이 원본을 저장할 때 만든다. 실패해도 저장은 그대로 둔다.
  - 빠진 썸네일은 `/api/uploads`가 처음 요청될 때 만든다. 공개 GET이 파일을 쓰므로 `images/` 안이고 원본이 있을 때만 만든다.
  - 이미지를 지울 때 썸네일도 지운다.
- 썸네일을 만들지 못하면 `/api/uploads`는 캐시하지 않는 500을 주고, 카드는 원본을 Next 이미지 최적화로 받는다. 원본을 썸네일 주소로 대신 보내지 않는다. 1MB가 넘는 PNG가 1년 동안 캐시되기 때문이다.
- `unoptimized`는 카드에만 쓴다. `next.config`에서 전체로 켜면 상세·프로필·스포트라이트에서 원본 PNG가 그대로 나간다.
- 기존 이미지의 썸네일은 스크립트로 채운다. 이미 있는 것은 건너뛴다.
  - 로컬: `npm run thumbnails:local`
  - 서버: `UPLOAD_PATH=<업로드 폴더> npm run thumbnails`
  - 크기나 품질을 바꾸면 `-- --force`를 붙여 모두 다시 만든다.

## JEV 카테고리 추천

- `app/api/categories/suggest/route.ts` → `lib/services/category/categoryService.ts` → `lib/services/category/jevCategoryService.ts` 순서로 처리한다.
- 카테고리는 DB에서 동적으로 읽는다. JEV의 `noul` 질문으로 각 카테고리를 독립적으로 평가하고, `MATCH_THRESHOLD = 0.5` 이상 중 점수가 높은 최대 3개를 추천한다. 따라서 결과는 0~3개일 수 있다.
- 관리자 `categoryEnabled`가 꺼져 있으면 추천하지 않는다. `TYPESAFE_API_KEY`가 없거나 JEV 호출이 실패하면 기존 Gemini/Ollama 추천으로 전환한다. 이미지 생성용 프롬프트 변환은 기존 LLM 설정을 사용한다.
- 선정성 필터 스위치와 카테고리 추천은 독립적이다. 필터가 꺼져 있어도 카테고리 추천이 켜져 있으면 JEV 카테고리 호출이 발생할 수 있다.
- 추천 API는 로그인한 사용자만 쓴다(`getUserIdFromCookie`). 요청마다 유료 JEV나 Gemini·Ollama를 부르기 때문이다.
- 사용자별 횟수 제한은 `CATEGORY_SUGGEST_RATE_LIMITS`(`constants/category.constants.ts`, 1분 20번·1시간 200번)이고 넘으면 429다. 메모리(`rateLimiter`)에 세므로 프로세스가 하나라는 전제다. 생성 버튼은 추천 실패를 무시하고 카테고리 없이 생성한다.
- 프롬프트는 앞 `CATEGORY_SUGGEST_PROMPT_MAX_CHARS`(1000자)만 LLM에 보낸다. 긴 프롬프트도 정상 입력이라 오류로 막지 않는다.

## 선정성 프롬프트 필터

- 관리자 **LLM 모델 설정 → 선정성 프롬프트 필터**가 `LlmSettings.sexualContentFilterEnabled`를 변경한다. Prisma 기본값은 `false`다.
- `lib/services/image/promptSafetyService.ts`에서 생성·편집 요청의 원문 프롬프트를 검사한다. `noul` 값이 `SEXUAL_CONTENT_THRESHOLD = 0.7` 이상이면 생성 전에 차단한다. JEV 키 누락·타임아웃·오류가 발생하면 대상 모델의 요청을 503으로 중단한다.
- 검사 대상은 `constants/model.constants.ts`의 `NSFW_CAPABLE_MODELS`에만 둔다. 현재는 `Model.QWEN_IMAGE_21` 하나이며 Qwen 생성과 Qwen 편집에서 검사한다. 다른 모델은 필터 설정 DB 조회와 선정성 JEV 호출을 모두 생략한다. NSFW 생성 가능 모델이 추가되면 이 목록을 함께 갱신한다.
- 필터는 입력 텍스트 검사다. 생성 이미지 자체의 내용까지 검증했다고 간주하지 않는다.

## 프롬프트 보정

- 생성·편집 폼의 **프롬프트 보정** 체크박스(`PromptEnhanceCheckbox`, 두 탭이 같은 값을 쓴다. 기본 켜짐, `PROMPT_ENHANCE_STORAGE_KEY`로 마지막 선택 기억)가 접수 요청에 보정 여부를 싣는다. 생성은 JSON `enhancePrompt: true`, 편집은 폼 필드 `enhancePrompt=true`일 때만 켠다. 값을 보내지 않는 요청은 예전처럼 보정하지 않는다. 무료다.
- **관리자 스위치**: 관리자 **LLM 모델 설정 → 프롬프트 보정**이 `LlmSettings.promptEnhanceEnabled`(기본 켜짐)를 바꾼다. 끄면 사용자가 체크해 두어도 보정하지 않는다.
  - 화면은 공개 `GET /api/prompt-enhancement`(`enhanceEnabled`만 내보낸다)로 이 값을 받아 체크박스를 꺼진 채 잠그고 이유를 보여 준다. 사용자의 선택은 그대로 기억해 두어 관리자가 다시 켜면 돌아온다.
  - 서버는 실행할 때(`jobPromptEnhancer`) `llmService.isPromptEnhanceEnabled()`로 다시 본다. 끄면 이미 대기 중인 작업과 폼을 거치지 않은 요청에도 바로 적용된다. 앞서 보정해 둔 결과(`ImageJob.enhancedPrompt`)는 꺼도 그대로 쓴다. 이미 LLM을 부른 결과이고, 제출한 이미지와 설명이 어긋나지 않게 하려는 것이다.
- **번역은 스위치 없이 늘 돈다.** 예전 관리자 **프롬프트 번역** 스위치 자리를 프롬프트 보정 스위치가 대신한다. 번역(SDXL용 영어 키워드 변환, 편집 지시문 영어 변환)은 끄면 로컬 모델 품질이 떨어지기 때문이다. `LlmSettings.translateEnabled` 컬럼은 코드가 읽지 않는다. 배포는 마이그레이션을 빌드·재시작보다 먼저 돌려 그동안 옛 프로세스가 이 컬럼을 읽으므로, 이 변경이 배포된 다음 배포에서 지운다.
- 실행할 때 `jobPromptEnhancer`가 관리자 LLM 설정의 provider·모델로 보정한다. 로컬은 워커가, 클라우드는 `cloudJobRunner.run`이 생성 직전에 부른다. 로컬 모델은 보정 결과를 받아 그대로 번역한다.
  - 결과는 입력 언어와 상관없이 **영어**로 받는다. 이미지 모델은 영어를 가장 잘 따르고, 번역을 거치지 않는 모델(Qwen 생성, 클라우드 모델)에도 그대로 가기 때문이다. 상세 페이지에는 원래 프롬프트가 제목으로, 영어 보정 결과가 본문으로 실려 두 언어가 함께 보인다.
  - 생성(`llmService.enhancePrompt`): 자세한 영어 묘사로 바꾼다.
  - 편집(`llmService.enhanceEditInstruction`): 결과도 영어 지시문이다. LLM은 원본 이미지를 볼 수 없으므로 요청한 변경만 구체적으로 적고, 이미지 내용을 추측하거나 다른 변경을 더하지 않는다. 대체할 것을 말하지 않은 제거 요청은 제거로 둔다. 마스크 여부를 넘긴다. 보정한 지시문은 그 뒤 `translateEditInstruction`을 거친다.
  - 편집 보정 결과가 원문의 `<imageN>` 자리 표시를 그대로 갖지 않으면(`keepsImageSlots`) 버리고 원문을 쓴다. 빠지면 어느 이미지인지 잃고, 새로 생기면 보정 LLM이 번호를 짐작한 것이다. 이 검사는 편집에만 한다(생성 프롬프트에는 참고 이미지가 없다).
  - 사용자는 "2번 이미지"처럼 말로 써도 된다(`<image1>`은 원본, 참고 이미지는 `<image2>`부터). 말을 자리 표시로 바꾸는 일은 영어 변환(`translateEditInstruction`, 규칙은 `imageSlotRule`)만 하고, 보정은 그 말을 말 그대로 옮긴다. 보정 LLM에도 맡겨 보았지만 "두 번째 참고 이미지"·"두 번째 사람"을 `<image2>`로 바꾸는 등 자주 틀렸고, 있는 번호로 틀리면 검사로 걸러지지 않는다. 영어 변환 결과는 원문의 자리 표시가 모두 남고 새 자리 표시가 실제 이미지만 가리킬 때만 쓴다(`hasValidImageSlots`, `lib/services/prompt/imageSlots.ts`).
- 보정 결과가 runner에 넘기는 프롬프트가 된다(Qwen 생성은 번역 없이 그대로 받는다). 결과는 `ImageJob.enhancedPrompt`에 바로 남기고, 완성하면 `GeneratedImage.enhancedPrompt`로 옮긴다. 원래 프롬프트(`prompt`)는 제목으로 그대로 둔다.
- 대기열로 되돌아간 작업은 남겨 둔 결과를 다시 쓴다. ComfyUI에 이미 제출한 작업(`externalId`)은 결과가 없어도 새로 보정하지 않는다. 다시 부르면 다른 결과가 나와 실제 이미지와 어긋난다.
- 보정은 부가 기능이라 실패해도 원문으로 생성·편집한다. LLM 오류, 쓸 수 없는 응답(`parseEnhancedPrompt`가 null), 공백만 다른 결과, `PROMPT_ENHANCE_MAX_LENGTH`(1000자)를 넘는 프롬프트가 그렇다. 작업을 실패시키거나 환불하지 않는다. 오류는 번역 실패처럼 `captureUnexpectedError`로 보낸다(4xx는 거른다).
- 이미지 상세 페이지는 `enhancedPrompt`를 접지 않은 본문("AI가 보강한 프롬프트", `lang="en"`)으로 보이고, 메타 설명·구조화 데이터에도 쓴다. 검색 엔진이 읽을 설명이 이것뿐이라 `<details>` 안에 넣지 않는다. 갤러리 검색도 이 칸을 본다.
- 클라우드 작업은 보정 시간(Gemini 30초, Ollama 61초까지)이 `CLOUD_TIMEOUT_MS`에 더해진다. 합쳐도 `STALE_RUNNING_MS`(15분)보다 충분히 짧게 둔다.
- 선정성 필터는 접수할 때 원문만 본다. 보정 결과는 따로 검사하지 않고 생성·편집에 쓰이고 공개된다.
- Gemini 호출은 번역·카테고리 대체 추천과 같은 프로세스 안 요청 한도(`GEMINI_REQUEST_LIMIT` 100회, 재시작 때 0으로 돌아감)를 함께 쓴다. 보정이 기본 켜짐이라 생성·편집마다 1회씩 쓴다.

## 주간 출석

- 매주 월요일 00:00 ~ 일요일 23:59(KST, `Asia/Seoul`) 주기로 하루 1회 출석 크레딧(`User.credits`)을 지급한다. 월요일 00:00 KST에 도장판이 초기화되며 이월은 없다.
- **KST 날짜 키 규칙**: 서버·MySQL 시간대에 기대지 않고 `lib/date/kst.ts`의 순수 함수(`toKstDateKey`, `weekStartOf`, `addDays`)로 `"YYYY-MM-DD"` 문자열 키를 계산한다. DB에도 `DateTime`/`@db.Date` 대신 `VARCHAR(10)` 문자열(`dateKey`)로 저장한다. 오늘 날짜는 항상 서버가 정하고 클라이언트가 보낸 날짜를 받지 않는다.
- **트리거 위치**: 리프레시 토큰이 14일 유지되어 사용자는 매일 로그인하지 않고, `AuthProvider`도 localStorage에 사용자 정보가 있으면 `/api/users/me`를 다시 호출하지 않는다. 따라서 로그인·토큰 갱신·GET 경로에 지급을 숨기지 않고, `app/layout.tsx`의 `AuthProvider`·`ModalProvider` 안에 마운트한 `AttendanceChecker`가 인증이 확인된 뒤 `POST /api/attendance`를 호출한다. `visibilitychange`로 탭이 다시 보일 때 KST 날짜 키가 바뀌었으면 다시 확인한다.
- **중복 지급 방지**: 이미 받은 날은 트랜잭션 전에 이번 주 기록으로 걸러 바로 돌려주어 불필요한 쓰기와 잠금을 줄이지만, 동시에 들어온 첫 요청은 앞단 검사를 함께 통과하므로 실제 방어는 여전히 유니크 제약이다. `AttendanceCheckIn`의 `@@unique([userId, dateKey])`와 `prisma.$transaction`으로 이번 주 기존 출석 수 계산(6회면 7번째 개근 보너스 포함) → `User.credits` 증가 → 기록 생성 순서로 원자적으로 처리한다. 자식 행을 먼저 INSERT하면 InnoDB FK 검사로 부모 `User` 행에 S 잠금이 걸려 동시 요청에서 `User` X 잠금 승격 시 데드락(1213)이 발생할 수 있으므로, `User` X 잠금을 먼저 잡아 같은 사용자 요청을 직렬화한다. 이미 출석한 날이면 기록 생성의 유니크 충돌(`P2002`)로 크레딧 증가까지 함께 롤백되며, 오류로 던지지 않고 "오늘 이미 받음" 상태로 돌려준다.
- **출석 기록 삭제 금지**: 별도 크레딧 거래 테이블이 없어 지급 근거가 `AttendanceCheckIn`뿐이다. `reward`에는 보너스를 포함한 실제 지급액을 저장하고 기록은 지우지 않는다.
- **알림 기록**: 지급이 커밋된 뒤 `ATTENDANCE` 알림을 남겨 모달을 놓쳐도 알림 목록에서 다시 볼 수 있게 한다. 알림은 편의 기록이라 지급 트랜잭션 밖에서 만들고, 실패해도 로그만 남긴다(지급을 되돌리지 않는다). 사용자가 앱을 보고 있을 때 생기므로 FCM 푸시는 보내지 않는다(`notificationService.createSilentSystemNotification`).
- **기본 꺼짐 및 비용 조절**: `AttendanceSettings` 설정 행(id=1)은 기본값 `enabled=false`로 생성되어 배포 직후에는 꺼져 있다. 관리자는 **출석** 탭에서 켜기/끄기(끄면 즉시 중단, 기존 지급분은 회수 안 함), 일일 보상(`rewardPerDay`), 7일 개근 보너스(`weeklyBonus`)를 조정할 수 있으며, **크레딧 비용 설정**과 함께 전체 크레딧 수급을 조절한다.

## 회원 탈퇴

- 프로필 수정 → **회원 탈퇴** → `DELETE /api/users/me` → `withdrawalService.withdraw`(`lib/services/auth/withdrawalService.ts`) 순서로 처리한다. 로컬 계정은 비밀번호를 다시 받고, 비밀번호가 없는 카카오 계정은 확인란만 받는다. 틀린 비밀번호는 로그인했던 브라우저의 로그인 실패와 같은 신뢰 칸에 센다. 이메일만 아는 사람이 로그인 창에서 잠근 익명 칸은 탈퇴를 막지 않는다(`docs/auth-attempt-limits.md`). 관리자 계정은 탈퇴할 수 없다(관리자가 모두 빠지면 관리자 화면에 들어갈 사람이 없다).
- **User 행은 지우지 않고 익명화한다.** 행을 지우면 `ImageJob`·`AttendanceCheckIn`이 cascade로 사라져 환불·지급 근거가 없어진다. `user.delete`를 쓰지 않는다.
  - email·nickname은 NOT NULL UNIQUE라 자리 표시 값(`withdrawnPlaceholders`)을 넣는다. 비밀번호·카카오 ID·FCM 토큰·프로필 사진을 비우고 크레딧을 0으로, `deletedAt`을 탈퇴 시각으로 채운다. 원래 이메일과 카카오 ID가 비므로 같은 계정으로 다시 가입하면 새 계정으로 시작한다(재가입은 제한하지 않는다).
  - 세션·인증 메일 토큰·로그인 실패 기록(두 칸 모두, IP·브라우저)·받은 알림은 지운다. 생성 이미지·댓글·좋아요·출석·생성 요청 기록은 남긴다. 남에게 보낸 좋아요·댓글 알림은 받은 사람의 기록이라 남기고, 문구에 박힌 닉네임만 "탈퇴한 사용자"로 바꾼다. 탈퇴한 뒤 남은 이미지·댓글에 반응이 달려도 그 사람 앞으로는 알림을 만들지 않는다(`createNotification`).
  - 프로필 사진 폴더(`profiles/<id>`)는 커밋한 뒤 지운다. 생성 이미지 파일은 갤러리에 남으므로 지우지 않는다.
  - 카카오 연결 끊기(unlink)는 아직 하지 않는다. 카카오 ID를 비우므로 다시 로그인하면 새 계정이 된다.
- **작성자 표시**: 탈퇴한 계정의 nickname 칸에는 자리 표시 값이 있으므로 그대로 내보내지 않는다. 작성자를 내보내는 쿼리는 `AUTHOR_SELECT`로 고르고 `toPublicAuthor`(`lib/user/withdrawn.ts`)로 바꿔 "탈퇴한 사용자"로 보낸다(이미지·댓글·알림·공개 프로필). 작성자를 내보내는 쿼리를 새로 만들 때도 이 둘을 쓴다.
  - "탈퇴한 사용자"로 시작하는 닉네임은 가입·프로필 수정·카카오 가입에서 막는다(`isReservedNickname`). 자리 표시 닉네임과 겹치면 탈퇴가 유니크 오류로 실패하고, 탈퇴한 사람의 댓글인 척할 수도 있기 때문이다.
- **남은 토큰**: 액세스 토큰은 서명만 보므로 다른 기기에 남은 토큰이 탈퇴 뒤에도 30분 동안 통과한다. 그래서 `getUserIdFromCookie`가 사용자 행의 `deletedAt`을 한 번 확인한다(PK 조회). 인증을 통과한 직후 탈퇴가 끼어드는 경우를 위해 생성 접수의 크레딧 차감, 출석 지급, 프로필 수정, FCM 토큰 저장도 `deletedAt: null` 조건으로 갱신한다. 사용자 행에 쓰는 코드를 새로 만들 때도 이 조건을 넣는다. 잔액 0만으로는 비용 0인 모델을 막지 못한다.
- **생성 요청**: 대기 작업은 탈퇴 트랜잭션에서 취소하고 환불하지 않는다(같은 트랜잭션에서 잔액을 0으로 만든다). 실행 중인 작업이 있으면 409로 거절한다. 끝날 때 탈퇴한 계정에 이미지를 저장하거나 크레딧을 돌려주기 때문이다. 잠금 순서는 작업 행 → 사용자 행으로 `closeWithRefund`·`failRunning`과 같게 두고 뒤집지 않는다. 생성 접수(`createJob`)는 사용자 행 → 작업 순서라 같은 사용자의 접수와 탈퇴가 겹치면 한쪽이 데드락(P2034)으로 되돌려진다. 상태는 어긋나지 않고, `errorHandler`가 P2034를 409 "잠시 후 다시 시도"로 바꾼다.

## 로그인·인증 메일 시도 제한

- 로그인·탈퇴 확인·인증 메일 재발송·가입의 시도 제한 규칙, 칸 두 개로 세는 계정 잠금, 신뢰 브라우저 쿠키, IP 판별, 알려진 한계는 `docs/auth-attempt-limits.md`에 있다. 정책이나 한도를 바꾸면 그 문서도 같이 고친다.
- 한도는 `constants/auth.constants.ts`의 `AUTH_ATTEMPT_LIMITS`에서만 바꾼다.
- 계정 잠금(`passwordAttemptService.verify`)의 잠금 순서 User → LoginAttempt를 뒤집지 않는다. 뒤집으면 탈퇴 트랜잭션(작업 → User → …)과 엇갈려 데드락이 날 수 있다.
- 비밀번호가 틀렸을 때 트랜잭션 안에서 던지지 않는다. 방금 넣은 실패 기록이 롤백된다. `verify`가 false를 돌려주고 호출부가 커밋 뒤에 던진다.
- 앱으로 넘기는 nginx server 블록이나 location을 새로 만들면 `proxy_set_header X-Forwarded-For $remote_addr;`를 넣는다. 설정이 레포 밖에 있어 빠뜨리기 쉽고, 빠뜨리면 IP 제한이 꺼진다.
- IP 제한과 재발송 간격은 메모리(`rateLimiter`)에 세므로 프로세스가 하나(PM2 fork 1개)라는 전제다. 프로세스를 늘리면 프로세스마다 따로 센다.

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

## 환경과 비밀 값

- 로컬은 `.env.local`, 배포 서버는 워크플로가 읽는 `~/.env.next`에 설정한다. TypeSafe 키는 서버 전용 `TYPESAFE_API_KEY`를 쓴다.
- Sentry는 `NEXT_PUBLIC_SENTRY_DSN`(공개 값, 비면 SDK가 꺼진다), `SENTRY_AUTH_TOKEN`(비밀, 빌드의 소스맵 업로드용), `SENTRY_ORG`·`SENTRY_PROJECT`를 쓴다. 테스트(`vitest.config.mts`의 `SAFE_ENV`, `e2e/env.ts`)에서는 DSN과 토큰을 빈 값으로 덮는다.
- 키·토큰·비밀번호 값을 로그·문서·커밋·응답에 남기지 않는다.

## 테스트와 검증

- 정적 검사(`npx tsc --noEmit`, ESLint, Prisma 스키마/마이그레이션 확인)와 실제 외부 API 호출, 화면·이미지 생성 흐름 검증은 각각 별개의 결과로 보고한다. 돌리지 못한 검증은 돌리지 못했다고 적는다.
- 훅이 두 개 있다.
  - `git commit` 때 husky pre-commit 훅이 스테이징한 파일에 `lint-staged`로 ESLint(`--fix`)와 Prettier를 돌린다. 고칠 수 없는 lint 오류가 남으면 커밋이 막힌다. 실패하면 원인을 고친다. `--no-verify`로 건너뛰지 않는다.
  - 포맷은 Prettier 기본값(`.prettierrc.json`)이다. 전체 포맷은 `npm run format`, 확인만 할 때는 `npm run format:check`를 쓴다. 문서(`*.md`)·`public`·`lib/generated`는 `.prettierignore`로 뺀다.
  - Claude Code는 파일을 수정할 때마다 `.claude/hooks/check-design-tokens.mjs`가 디자인 토큰 규칙을 검사한다(`.claude/settings.json`). 위반 메시지를 받으면 바로 고친다.
  - `.claude/settings.json`과 `.claude/hooks/`는 팀 공유용이라 커밋한다. 개인 권한 설정은 `.claude/settings.local.json`(커밋 안 함)에 둔다.
- 이 개발 PC는 AI 서버를 겸한다. `npm run local-dev`도 워커를 돌리고 `.env.local`의 `COMFYUI_URL`은 실제 ComfyUI를 가리킨다. 로컬 `imagen` DB에 PENDING 작업을 넣으면 실제 GPU로 생성된다. 대기열 테스트는 아래 테스트 DB와 가짜 ComfyUI로 한다.
- 자동 테스트는 세 가지다. 컴포넌트 테스트는 두지 않는다. 화면의 분기 로직은 순수 함수로 빼서 단위 테스트한다.

| 종류 | 파일 | 실행 | DB |
|---|---|---|---|
| 단위 (Vitest) | 소스 옆 `*.test.ts` | `npm test` (`npm run test:watch`) | 쓰지 않는다. 닿으면 닫힌 주소로 가서 실패한다. |
| DB 통합 (Vitest) | 소스 옆 `*.db.test.ts` | `npm run test:db` | `imagen_test` |
| E2E (Playwright) | `e2e/*.spec.ts` | `npm run test:e2e` | `imagen_e2e` |

- 로직을 바꾸면 같은 작업에서 테스트도 쓴다.

| 바꾼 것 | 테스트 |
|---|---|
| 크레딧·작업 상태·한도처럼 DB 상태를 바꾸는 서비스 | `*.db.test.ts`. 동시 요청이 걸리는 코드면 동시성 테스트도 쓴다 |
| 분기가 2개 이상인 순수 로직(계산·검증·변환·날짜) | `*.test.ts` |
| 로그인·생성처럼 여러 화면을 거치는 핵심 흐름 | E2E를 검토한다 |
| 화면 표시만, 문구, 설정, 한 줄 래퍼 | 쓰지 않는다. 보고에 이유를 한 줄 적는다 |

- 기대값은 요구와 문서에서 가져온다. 구현을 보고 역산하지 않는다. 쓴 뒤 방어 코드를 한 줄 빼거나 뒤집어 테스트가 실패하는지 확인한다.
- 버그를 고칠 때는 재현하는 테스트를 먼저 쓰고 실패를 확인한 뒤 고친다.
- 테스트를 통과시키려고 기능 코드를 약하게 고치지 않는다. 앱 버그로 보이는 실패는 기대값을 맞추지 말고 보고한다.
- 끝내기 전에 바꾼 범위의 테스트를 돌린다(`npm test`, DB를 건드렸으면 `npm run test:db`). 돌린 것과 못 돌린 것을 나눠 보고한다.
- 루트 `.env`와 `.env.local`의 `DATABASE_URL`은 실제 `imagen`이다. 테스트 DB 주소는 `test/database.ts`에서만 만든다(`.env.local` 주소에서 DB 이름만 바꾼다). DB를 만들고 지우는 명령은 이름이 `_test`·`_e2e`로 끝나고 호스트가 이 PC일 때만 실행된다.
- 두 테스트 DB는 실행할 때 `prisma migrate reset`으로 새로 만들고 끝나면 DROP한다. 그래서 테스트가 만든 계정·행을 하나씩 지우지 않아도 된다.
- E2E는 `imagen_e2e`를 보는 `next dev`를 `127.0.0.1:3100`에 따로 띄운다. Next 16은 같은 폴더에서 `next dev`를 두 개 띄우지 못하게 잠그므로 개발 서버를 끈 뒤 돌린다.
- E2E 서버의 환경 변수는 `e2e/env.ts`에서 정한다. 외부로 나가는 환경 변수를 추가하면 여기에도 빈 값이나 닫힌 주소로 넣는다. 생성 대기열 워커는 꺼져 있다.
- E2E 테스트는 `@playwright/test`가 아니라 `e2e/support/test.ts`의 `test`를 쓴다. 브라우저 코드가 Firebase·Google Analytics에 실제 측정 ID로 보내는 요청을 끊는다.
- 처음 설치한 뒤 한 번 `npx playwright install chromium`으로 브라우저를 받는다.
- Vitest는 `.env.local`을 읽지 않는다. 그런데 `COMFYUI_URL`이 비면 코드가 `127.0.0.1:8188`(이 PC의 실제 ComfyUI)로 붙으므로, `vitest.config.mts`의 `SAFE_ENV`가 두 프로젝트 모두에서 외부 주소를 닫힌 주소로 덮는다. db 테스트는 `UPLOAD_PATH`를 임시 폴더로 돌린다(`test/db/uploadPath.ts`). 비워 두면 실제 `uploads/`에 쓰고 워커의 정리가 실제 `job-inputs`를 지운다.
- 테스트에서 AI 서버·공급자 호출 모듈(`localHealth`·`localRunners`·`cloudRunners`)은 factory를 준 `vi.mock`으로 바꾼다. 오류 클래스는 모킹하지 않은 `localServer`에서 가져와야 워커의 `instanceof` 분기가 맞는다. 사용자·작업 행과 초기화는 `test/db/factories.ts`를 쓴다.
- 테스트 데이터로 외부 호출(Discord 웹훅, JEV, Gemini·OpenAI, FCM)이 나가지 않게, 테스트 프로세스에서는 해당 환경 변수를 비운다.
  - `next dev`는 `.env.local`을 스스로 읽지만 이미 있는 환경 변수는 덮지 않는다. 빈 값으로 넘겨도 비운 채로 유지된다.
  - 클라우드 모델 생성은 `OPENAI_BASE_URL`·`GOOGLE_GEMINI_BASE_URL`을 가짜 서버로 돌려 시험한다. 두 SDK가 이 변수를 읽는다. Discord 웹훅도 가짜 서버 주소로 돌려 두면 보낸 내용을 확인할 수 있다.
- 브라우저로 확인할 때 `localhost` 쿠키는 포트와 상관없이 개발 서버 세션과 공유된다. 테스트 계정은 `127.0.0.1`처럼 다른 호스트로 로그인한다.
- 테스트로 만든 계정·DB 행·업로드 파일은 끝나면 지운다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
