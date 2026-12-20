# AGENTS.md — ImageGen Project

AI 이미지 생성 플랫폼. 다중 AI 모델 지원, 소셜 기능(좋아요/댓글), 크레딧 기반 사용량 관리, 실시간 알림, 관리자 대시보드를 포함한다.

---

## 기술 스택

- **Framework**: Next.js (App Router), React 19
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4, shadcn/ui, Radix UI, Framer Motion
- **DB**: MySQL + Prisma ORM (client at `lib/generated/prisma`)
- **State**: Zustand (클라이언트), TanStack Query v5 (서버 상태)
- **Auth**: JWT (HTTP-only 쿠키) + Kakao·Google OAuth2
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
  - 페이지가 뜰 때(마운트 `useEffect` 등) 서버 액션(`"use server"`)을 부르지 않고 API 라우트를 `fetch`한다. 서버 액션은 응답이 올 때까지 Next 라우터 상태를 바꿔 두어, 서버 컴포넌트 오류로 `app/[locale]/error.tsx`를 그리는 렌더와 겹치면 운영 빌드에서 오류 화면 대신 React #310으로 화면이 빈다. `e2e/page-load.spec.ts`가 로드 중 서버 액션 요청을 막는다.
- 타입은 `types/*.interfaces.ts`, 상수는 `constants/*.constants.ts`에 둔다. 로컬 모델인지는 `isLocalModel()`·`LOCAL_MODELS`(`constants/model.constants.ts`)로 판별하고, 모델 비교를 여러 곳에 늘어놓지 않는다.
- 사용자에게 보이는 문구·에러 메시지와 코드 주석은 한국어로 쓴다. 주석에는 코드가 왜 그렇게 생겼는지를 적는다.
- **색은 디자인 토큰으로만 쓴다.** `bg-destructive`, `text-success`, `text-muted-foreground`처럼 `styles/tokens.css`의 의미 토큰을 쓰고, `bg-red-500` 같은 팔레트 클래스, `bg-[#…]` 같은 임의 색, 원시 토큰(`--ref-*`, 옛 이름 `--palette-*`) 직접 참조는 쓰지 않는다(ESLint `no-restricted-syntax`가 막는다). 토큰은 원시 `--ref-*` → 의미 `--sys-*` → 컴포넌트 `--comp-*` 3단계이고 공통 값은 `styles/nemo.css`(nemo-ui 관리, 앱에서 고치지 않음), 제품 값은 `styles/tokens.css`에 둔다.
  - 맞는 역할이 없으면 `styles/tokens.css`에 토큰을 추가한다. 순서는 원시(`--ref-*`) → 의미(`--sys-color-*`, `:root`·`.dark`) → `@theme inline`이고, `docs/design-system.md` 표에도 적는다.
  - 색 때문에 `dark:`를 쓰지 않는다. 늘 어두운 영역은 컨테이너에 `dark` 클래스를 붙인다. shadcn 변형의 `dark:` 값을 덮을 때만 같은 접두사로 토큰을 쓴다.
  - 예외는 사진 위 `text-white`·`bg-black/*`, 사용자가 고르는 콘텐츠 색, 외부 브랜드 색(토큰으로 둔다)이다.
- `next.config.ts`에서 `reactCompiler: true`다. `react-hooks` 규칙을 `eslint-disable`로 끄지 않는다. 끄면 컴파일러가 그 컴포넌트를 최적화하지 않는다. 의존성 경고는 `useCallback` 등으로 맞춘다.
- **크레딧은 `creditService`(`lib/services/credit/creditService.ts`)로만 바꾼다.** 바꿀 때마다 같은 트랜잭션에서 크레딧 원장(`CreditTransaction`)에 한 줄을 남긴다. 다른 파일에서 `data: { credits }`·원시 SQL로 바꾸면 `creditService.source.test.ts`가 실패한다. 설계·대사·배포 틈은 [크레딧 원장](docs/credits.md)에 있다.
  - 서비스는 사용자 행을 잠그고(`SELECT … FOR UPDATE`) 그 잔액으로 확인한 뒤, 잠근 잔액이 그대로일 때만 새 잔액으로 바꾼다. 먼저 조회하고 나중에 깎으면 동시 요청에서 잔액이 음수가 될 수 있다.
  - 원장 행이 가리킬 자식 행(작업·출석 기록)을 같은 트랜잭션에서 만들 때는 `creditService.lockUser`로 사용자 행을 먼저 잠근다. 자식 행을 먼저 넣으면 FK 공유 잠금 때문에 같은 계정의 동시 요청이 데드락이 난다.
  - 원장 행과 원장이 가리키는 작업·출석 기록은 지우지 않는다(`Restrict`). 사용자 내역에는 관리자 메모를 싣지 않는다.

## 다국어 (ko/en)

- `next-intl`로 한국어(기본)와 영어를 지원한다. 설정은 `i18n/routing.ts`이고, 모든 언어가 접두사를 단다(`/ko/explore`, `/en/explore`, `localePrefix: "always"`). 언어를 늘려도 주소 규칙이 같게 하려는 것이다.
- 접두사 없는 주소(`/explore`, 메일 인증·푸시·카카오 콜백 뒤 이동처럼 서버가 만드는 링크)는 프록시가 `NEXT_LOCALE` 쿠키, 없으면 Accept-Language를 보고 `/ko`나 `/en`으로 보낸다. 언어 선택이 쿠키를 남긴다. 로그인하면 프로필 설정(`/profile?tab=settings`, `ProfileSettings`)에서, 비로그인이면 헤더(`LocaleSwitcher`)에서 고르고, 둘 다 `useChangeLocale`을 쓴다. 테마도 같은 자리에서 바꾼다. 카카오 Redirect URI(`/api/auth/kakao/callback`)처럼 `/api` 경로는 언어 처리를 거치지 않는다.
- 페이지는 모두 `app/[locale]/` 아래에 둔다. 루트 레이아웃(`<html lang>`)은 `app/[locale]/layout.tsx` 하나다. 맞는 경로가 없는 주소의 404는 `app/global-not-found.tsx`(`experimental.globalNotFound`)가 라우팅 단계에서 그린다. 언어 레이아웃 안의 404는 레이아웃의 `Suspense`가 먼저 응답을 흘려보내 200이 되기 때문이다. API 라우트·`robots`·`sitemap`·`global-error`는 `app/` 바로 아래에 그대로 둔다.
- 화면 문구는 `messages/<언어>/<네임스페이스>.json`에 두고 `useTranslations("ns")`(서버는 `getTranslations`)로 쓴다. 문구를 고치거나 추가하면 ko와 en을 함께 고친다. 키는 ko 파일 기준으로 타입 검사되고(`global.d.ts`), `messages/messages.test.ts`가 두 언어의 키·값 자리(`{count}`, `<br>`)가 같은지 본다. 새 네임스페이스는 `messages/index.ts`에 두 언어 모두 등록한다.
- 이동은 `@/i18n/navigation`의 `Link`·`useRouter`·`usePathname`·`redirect`·`getPathname`로 한다. `next/link`나 `next/navigation`의 것을 쓰면 영어 화면에서 한국어 주소로 떨어진다(ESLint `no-restricted-imports`가 막는다). `usePathname()`은 언어 접두사를 뗀 경로를 준다. 프록시(`proxy.ts`)는 접두사 없는 주소를 먼저 언어 주소로 보내고, 로그인 검사는 접두사를 뗀 경로로 해서 같은 접두사로 보낸다(`splitLocalePath`).
- 메타데이터는 `createPageMetadata`·`localeAlternates`(`lib/metadata.ts`)로 언어별 canonical과 hreflang을 넣는다. x-default는 언어를 골라 주는 접두사 없는 주소다. 사이트맵은 페이지마다 언어별 주소를 한 항목씩 싣는다.
- 날짜·숫자는 언어에 맞춘다. date-fns는 `useDateFnsLocale()`(`lib/i18n/dateLocale.ts`), 숫자는 `useFormatter()`를 쓴다.
- **서버 오류 문구는 한국어 한 벌이다.** Discord·Sentry 로그도 같은 문구를 쓰기 때문이다. 화면에 보일 때 `FetchUtil`이 `translateApiErrorMessage`(`lib/i18n/apiErrorMessages.ts`)로 영어로 바꾼다. `ApiError` 문구를 새로 만들거나 고치면 이 표에도 넣는다. `apiErrorMessages.test.ts`가 소스의 문구가 모두 표에 있는지 검사한다.
- 번역하지 않는 것: 관리자 화면, DB에 저장된 문구(알림 본문, 작업 실패 사유, 카테고리 이름), 메일, Discord 로그, LLM 프롬프트.

## DB와 마이그레이션

- 스키마를 바꾸면 `prisma/migrations/<YYYYMMDDHHMMSS>_<설명>/migration.sql`을 만든다. SQL은 `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script`로 뽑을 수 있다.
- 로컬 Windows MySQL은 테이블명을 소문자(`notification`)로 보고하지만 운영 Linux MySQL은 대소문자를 구분한다. 뽑은 SQL의 테이블명을 Prisma 모델명(`Notification`, `ImageJob` 등)과 똑같이 고친 뒤 커밋한다.
- 로컬 적용은 `npx prisma migrate deploy` 다음 `npx prisma generate`다. Windows에서 `prisma generate`가 엔진 DLL 교체 오류를 내면 개발 서버를 종료한 뒤 다시 실행하고, 마이그레이션 상태와 새 컬럼 조회를 확인한다. 버전이 같으면 엔진은 바뀌지 않으므로 남은 `.tmp` 파일만 지워도 된다.

## 로컬 모델 생성 대기열

- 집 AI 서버(ComfyUI: Z-Image·Qwen, A1111: Stable Diffusion XL)는 늘 켜져 있지 않다. 로컬 모델의 생성(`POST /api/generate-image`)과 Qwen 편집(`POST /api/edit-image`, 모델을 보내지 않으면 Qwen)은 모두 `ImageJob` 테이블에 접수하고(202, `kind`가 `GENERATE`·`EDIT`), 워커가 서버가 켜지면 `id` 순서대로 한 건씩 처리한다. 워커 하나가 직렬로 돌기 때문에 GPU를 동시에 쓰지 않는다.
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
- 크레딧은 접수할 때 먼저 차감하고(`creditService.chargeJob`), 실패·취소·만료 때 상태 변경과 같은 트랜잭션에서 돌려준다(`creditService.refundJob`). 원장에는 작업당 차감 한 줄, 환불 한 줄만 남는다.
- 로컬 서버 호출, 워커 복구, 편집 입력과 이미지 비율을 바꾸기 전에 [로컬 작업 지침](.agent-kit/references/local-jobs.md)을 읽는다.
- **클라우드 모델 생성 요청**: 클라우드 모델(외부 API로 생성하는 DALL-E 3·Google Imagen·Nano Banana, `CLOUD_MODELS`)도 `ImageJob`에 생성 요청으로 기록하고 202로 응답한다. 화면이 작업 상태를 조회하므로 생성 중에 새로고침해도 진행 상황과 결과가 이어지고, 실패 기록이 환불 근거로 남는다.
  - 대기열에 세우지 않는다. 접수할 때 RUNNING(시도 1회)으로 만들고, 요청을 받은 프로세스가 `cloudJobRunner`로 바로 실행한다. GPU를 쓰지 않으니 직렬로 돌 이유가 없고, 로컬 작업 뒤에 세우면 몇 초면 끝날 생성이 수십 분 밀린다. 워커는 클라우드 작업을 가져가지 않고, 대기 순번도 로컬 모델 작업끼리만 센다.
  - 공급자 호출에서 난 오류는 모두 `GenerationFailedError`로 바꿔 실패로 끝내고 환불한다.
  - 끊긴 클라우드 작업(재시작 때 `recoverInterrupted`, 응답 없음 `recoverStale`)은 대기열로 되돌리지 않고 실패로 끝내 환불한다. ComfyUI의 `prompt_id`처럼 이어 받을 ID가 없어서 다시 호출하면 비용을 두 번 내기 때문이다.
  - 실행 중인 클라우드 작업은 진행 메시지를 갱신하지 않는다. 그래서 프롬프트 보정 시간과 호출 제한 시간(`cloudRunners`의 `CLOUD_TIMEOUT_MS` 3분, OpenAI 재시도 1회)을 합쳐도 워커의 `STALE_RUNNING_MS`(15분)보다 충분히 짧게 둔다. 셋 중 하나를 바꾸면 이 관계를 지킨다.
  - 생성 페이지는 따라가던 작업 번호를 `sessionStorage`(`generate.trackedJobId`)에 두고, 새로고침하거나 다른 페이지에 다녀오면 요청 내용을 폼에 되살려 이어서 따라간다. 편집은 입력 이미지를 되살릴 수 없어 편집 모델만 되살린다.
  - Nano Banana는 `gemini-nano-banana-3`을 쓴다(생성·편집 같음, 2.1과 단가가 같아 2026-12-14에 바꿨다). 생성도 저장 크기(`size`)를 해상도 표가 아니라 결과 이미지에서 읽는다. 버전마다 같은 비율의 크기가 달랐다.
- **이미지 편집 모델**: 편집 탭은 `EDIT_MODELS`(Qwen Image 2.1·Nano Banana)에서 고른다. 편집 요청은 폼 필드 `model`을 싣고, 없으면 Qwen이다(`DEFAULT_EDIT_MODEL`). 편집 불가 모델은 400(`editRequestService.parseModel`).
  - Qwen 편집은 로컬 대기열로, Nano Banana 편집은 클라우드 생성처럼 접수 즉시 실행한다(`cloudJobRunner.submitEdit` → `runCloudEdit`). 크레딧·하루 한도·워커 제외·끊긴 작업 정리는 모델 기준이라 생성과 똑같이 적용된다. 편집 단가는 그 모델의 생성 단가를 그대로 쓴다.
  - 마스크(칠한 곳만 편집)는 `MASK_EDIT_MODELS`(Qwen)만 받는다. 화면은 다른 모델에서 칠하기 스위치를 숨기고 그려 둔 마스크를 버리며, 서버는 그 모델의 요청에 `mask` 필드가 있기만 해도 400(`MASK_NOT_SUPPORTED`)으로 거절한다.
  - Nano Banana 편집은 지시문을 영어로 바꾸는 변환(`translateEditInstruction`)을 거치지 않는다. 대신 이미지 파트마다 `<imageN> (image N, "N번 이미지", …)` 라벨을 붙여 지시문의 번호와 짝짓는다(`buildNanoBananaEditParts`). 출력 비율은 원본에 가장 가까운 Gemini 비율로 명시하고(참고 이미지 비율을 따라가지 않게), `size`·`ratio`는 결과 이미지에서 읽는다. 갤러리 모델명은 `nano-banana-edit`이고 작업 모델은 `nano-banana` 그대로다.
- 클라우드 한도, 업로드 공개 범위, 워커 환경 변수를 바꾸기 전에 [한도와 저장소 지침](.agent-kit/references/limits-uploads.md)을 읽는다.

## 갤러리와 추천

갤러리 썸네일이나 카테고리 추천(Gemini 결정 모델)을 바꾸기 전에 [이미지 표시와 추천 지침](.agent-kit/references/gallery.md)을 읽는다.

## 선정성 프롬프트 필터

- 관리자 **LLM 모델 설정 → 선정성 프롬프트 필터**가 `LlmSettings.sexualContentFilterEnabled`를 변경한다. Prisma 기본값은 `false`다.
- `lib/services/image/promptSafetyService.ts`에서 생성·편집 요청의 원문 프롬프트를 검사한다. Gemini 결정 모델(`askNoul`, `lib/services/geminiDecisionService.ts`)의 `noul` 값이 `SEXUAL_CONTENT_THRESHOLD = 0.7` 이상이면 생성 전에 차단한다. Gemini가 입력 자체를 막으면(`prompt_feedback.block_reason`) 그것도 차단이다. `GEMINI_API_KEY` 누락·타임아웃·오류가 발생하면 대상 모델의 요청을 503으로 중단한다.
- 검사 대상은 `constants/model.constants.ts`의 `NSFW_CAPABLE_MODELS`에만 둔다. 현재는 `Model.QWEN_IMAGE_21` 하나이며 Qwen 생성과 Qwen 편집에서 검사한다. 다른 모델은 필터 설정 DB 조회와 선정성 검사 호출을 모두 생략한다. NSFW 생성 가능 모델이 추가되면 이 목록을 함께 갱신한다.
- 필터는 입력 텍스트 검사다. 생성 이미지 자체의 내용까지 검증했다고 간주하지 않는다.

## 프롬프트 보정

- 생성·편집 폼의 **프롬프트 보정** 스위치(`PromptEnhanceSwitch`, 두 탭이 같은 값을 쓴다. 기본 켜짐, `PROMPT_ENHANCE_STORAGE_KEY`로 마지막 선택 기억)가 접수 요청에 보정 여부를 싣는다. 생성은 JSON `enhancePrompt: true`, 편집은 폼 필드 `enhancePrompt=true`일 때만 켠다. 값을 보내지 않는 요청은 예전처럼 보정하지 않는다. 무료다.
- **관리자 스위치**: 관리자 **LLM 모델 설정 → 프롬프트 보정**이 `LlmSettings.promptEnhanceEnabled`(기본 켜짐)를 바꾼다. 끄면 사용자가 체크해 두어도 보정하지 않는다.
  - 화면은 공개 `GET /api/prompt-enhancement`(`enhanceEnabled`만 내보낸다)로 이 값을 받아 스위치를 꺼진 채 잠그고 이유를 보여 준다. 사용자의 선택은 그대로 기억해 두어 관리자가 다시 켜면 돌아온다.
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

출석·보상 변경 전 [출석 지침](.agent-kit/references/attendance.md)을 읽는다. 출석 지급 기록은 삭제하지 않는다.

## 회원 탈퇴와 인증

인증·가입 약관 동의·탈퇴·사용자 정보 변경 전 [계정 지침](.agent-kit/references/auth.md)을 읽는다. 탈퇴는 익명화하고 사용자 갱신 시 `deletedAt: null` 조건을 적용한다. 소셜(카카오·Google) 신규 가입은 콜백에서 계정을 만들지 않고 약관 동의 화면을 거친다. 수집 항목이나 외부 서비스가 바뀌면 개인정보 처리방침(`messages/<언어>/legal.json`)을 함께 고친다.

## 에러 모니터링 (Sentry)

오류 처리·로깅·외부 요청·계측 변경 전 [Sentry 지침](.agent-kit/references/sentry.md)을 읽는다. 개인정보 수집을 켜기 전에 사용자에게 묻는다.

## 환경과 비밀 값

- 로컬은 `.env.local`, 배포 서버는 워크플로가 읽는 `~/.env.next`에 설정한다. 카테고리 추천과 선정성 필터는 번역·보정과 같은 서버 전용 `GEMINI_API_KEY`를 쓴다.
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
DB·E2E·외부 연동 테스트를 작성하거나 실행하기 전에 [테스트 환경 지침](.agent-kit/references/test-environment.md)을 읽는다. 루트 환경 파일은 실제 DB를 가리킨다. 테스트는 전용 DB와 가짜 외부 서비스로 격리한다.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- agent-kit:start -->
## 공통 작업 기준

- 먼저 프로젝트 지침, 기존 구현, 작업 트리의 사용자 변경을 확인한다. 프로젝트의 구체적인 규칙을 우선한다.
- 기존 컴포넌트와 의존성을 우선 사용한다. 새 패키지 설치, 커밋, 푸시, 배포는 사용자가 요청한 범위에서만 한다.
- 토큰, 쿠키, 개인 정보, 환경 변수 값은 로그·문서·테스트 결과에 남기지 않는다.
- 변경한 동작을 검증하고 실행하지 못한 검사와 이유를 구분해 한국어로 보고한다.
- 공통본은 .agent-kit/common/에서 직접 고치지 않는다. 프로젝트 규칙은 .agent-kit/rules/에, 로컬 스킬은 .agent-kit/skills/에 작성한 뒤 npm run kit:sync를 실행한다.
- 공통본 업데이트 요청에는 kit-update, 변경 검증에는 kit-verify, 읽기 전용 리뷰에는 kit-review를 사용한다.

## 프론트엔드 구현

화면을 만들 때는 `create-page`, 재사용할 UI의 계약을 정하거나 변경할 때는 `create-component`, 실제 브라우저에서 검증할 때는 `verify-ui`를 사용한다. 아래 기준은 프로젝트의 기술 선택과 명시된 디자인 요구에 맞춰 적용한다.

- 먼저 가장 가까운 기존 화면에서 라우팅, 레이아웃, 데이터 접근, 권한 처리의 위치를 찾는다. 페이지는 이 흐름과 UI를 조합하고, 공통 UI는 특정 라우트나 도메인 API에 의존하지 않도록 한다.
- 공유할 필터와 페이지 번호는 기존 URL 규약을 따르고, 원격 데이터는 기존 조회 계층에서 관리한다. 일시적인 입력과 열림 상태는 필요한 가장 좁은 범위에 둔다.
- 최초 로딩, 데이터 없음, 오류를 구분한다. 재조회 중 기존 결과를 유지할 수 있는지 살피고, 검색 조건이 바뀌면 오래된 응답이 새 결과를 덮지 않도록 한다.
- 저장 중 중복 제출을 막고, 실패 시 사용자의 입력과 복구 경로를 남긴다. 화면에서 버튼을 숨기는 것만으로 접근 권한을 보장할 수 없다.

### 컴포넌트 선택

- 저장소의 사용 가이드와 실제 호출부부터 살핀다. 기존 화면 패턴 → 공통 컴포넌트 조합 → 기존 변형 확장 → 새 구현 순서로 적합성을 판단한다.
- 공유 범위는 행동과 변경 이유가 같은지로 정한다. 기능 전용 상태나 권한 분기는 도메인에 두고, 비슷한 외형만으로 범용 옵션을 늘리지 않는다.
- 기존 기본값과 키보드 동작을 보존한다. 서로 배타적인 상태를 여러 불리언으로 노출하기보다 의도가 드러나는 한 가지 상태로 표현한다.

### 디자인 시스템

- 색, 글자, 간격, 모서리, 그림자는 해당 프로젝트의 토큰과 컴포넌트 규격을 따른다. 성공·위험·선택 상태는 역할에 맞는 의미 토큰을 사용한다.
- 반복되는 스타일은 호출부마다 덮어쓰기 전에 공통 변형을 검토한다. 새 토큰이 필요하면 기존 테마별 정의와 사용 가이드를 함께 갱신한다.
- 지원하는 테마에서 기본, 포커스, 비활성, 오류 상태가 구분되는지 확인한다. 사용자 콘텐츠 색과 브랜드 표시는 제품의 예외 기준을 따른다.
- Nemo UI를 쓰는 앱에서는 토큰·스타일 재정의 검사기와 테스트를 앱별로 만들거나 복사·수정하지 않는다. 원본은 nemo-ui의 `scripts/check-ui-overrides.mjs`와 같은 이름의 테스트다. 규칙 변경은 원본에 테스트와 함께 반영하고 병합 뒤 각 앱에서 `npm run ui:update`와 `npm run ui:check`를 실행한다. Agent Kit 훅도 같은 관리 파일을 사용한다.
- 구형 v2 업데이트기로 처음 공통 검사기를 도입할 때만 `npm run ui:update`를 두 번 실행한다. 기존 파일과 충돌하면 차이를 검토한 뒤 넘겨받을 파일이 맞을 때만 `npm run ui:update -- --adopt`를 사용한다.

### 접근성

- 이동은 링크, 실행은 버튼 등 기본 HTML 의미와 동작을 활용한다. 아이콘 버튼은 동작 이름을 제공하고 폼 필드에는 레이블과 관련 오류 설명을 연결한다.
- 포커스 순서와 표시를 유지한다. 모달은 열릴 때 내부로 포커스를 옮기고 닫을 때 합리적인 위치로 돌린다. 토글, 펼침, 정렬 방향 등은 보조 기술에도 전달한다.
- 상태를 색만으로 구분하지 않는다. 중요한 비동기 결과를 포커스를 빼앗지 않고 알리고, 반복 애니메이션은 동작 줄이기 설정을 고려한다.

### 반응형 레이아웃

- 실제 콘텐츠가 깨지는 폭과 제품의 중단점을 기준으로 배치한다. 긴 이름, 번역문, 큰 숫자와 확대 상태에서도 핵심 동작을 사용할 수 있게 한다.
- 넓은 표처럼 가로 이동이 필요하면 해당 영역 안에서 처리한다. 페이지 전체에 overflow를 숨겨 잘림을 가리지 않는다.
- 좁은 화면에서 고정 헤더·하단 바와 열린 메뉴가 입력이나 확인 버튼을 가리지 않는지 살핀다.

### 성능

- 첫 표시를 막는 연쇄 요청, 중복 조회, 불필요한 클라이언트 코드와 레이아웃 이동을 변경 범위에서 확인한다.
- 이미지 표시 공간과 적절한 전송 크기를 정한다. 첫 화면의 핵심 이미지와 화면 밖의 이미지를 구분해 로딩 우선순위를 선택한다.
- 큰 목록, 번들, 렌더링을 최적화할 때 동일한 데이터와 환경에서 변경 전후를 측정한다. 추측에 근거한 캐시나 메모이제이션을 추가하지 않는다.

### 검증

- 바뀐 사용자 행동에 맞춰 테스트를 고른다. 계산은 단위 테스트, 입력과 상태 전환은 컴포넌트·통합 테스트, 주요 경로는 브라우저에서 확인한다.
- 공통 UI 변경은 다른 대표 사용처도 검증한다. 시각 회귀 기준은 의도한 변경을 확인한 뒤 갱신하고, 자동 검사와 실제 화면에서 확인한 범위를 구분해 보고한다.

### 화면 변경 보고

- 브라우저 도구는 ego-browser를 우선 사용한다. 쓸 수 없거나 실행되지 않을 때만 도구가 제공하는 다른 브라우저 도구를 쓰고, 그 사실과 이유를 보고한다.
- 화면이 바뀐 작업의 최종 답변에는 사용자가 바로 열어 볼 수 있도록 확인한 개발 서버 주소를 프로토콜·호스트·포트·경로까지 적고(예: `http://localhost:5173/users`), 답변 시점에 서버가 계속 실행 중인지 밝힌다. 서버를 띄우지 못했으면 실행 명령과 실패 이유를 대신 적는다.
- 같은 답변에 변경 후 화면 캡처를 이미지로 넣는다. 이미지를 표시할 수 없는 환경이면 저장한 파일 경로를 링크로 남긴다. 변경 전 화면을 확보할 수 있으면 같은 데이터·뷰포트·테마로 찍은 전후를 함께 둔다.
- PR을 만들 때 본문에도 같은 캡처를 넣는다. 캡처 파일은 저장소에 커밋하지 않고 GitHub PR 편집 화면에 첨부해 생긴 이미지 주소를 쓴다. 첨부하지 못했으면 본문에 그 사실을 적고 답변에서 알린다. 로컬 개발 서버 주소는 PR 본문에 넣지 않는다.
- 토큰, 개인 정보, 실제 고객 데이터가 보이는 캡처는 쓰지 않는다. 가리거나 테스트 데이터로 다시 찍는다.

## ImageGen에서 프론트엔드 프리셋 사용

- [Nemo UI Storybook](https://storybook.nemokoala.com)에서 ImageGen의 두 모드와 사용 예시를 확인한다. `nemo-ui.lock.json`에 있는 공통 UI와 테마는 nemo-ui에서 스토리와 함께 수정하고 `npm run ui:update`로 반영한다. `npm run ui:check`로 동기화를 검사한다.
- 화면 구현 전 [공통 컴포넌트 선택 기준](docs/design-system.md)과 유사 화면을 확인한다. 기본 동작은 `Button`, 사진 위는 `variant="overlay"`, 별도 모양은 `PlainButton`, 요청 중에는 `LoadingButton`, 버튼 모양의 링크는 `Button asChild`를 쓴다.
- 화면에 `button`, `input`, `textarea`, `select`, `table`을 직접 작성하지 않는다. 예외는 `eslint-rules/ui.mjs`의 기본 UI 구현 파일에 한정한다. 설정 편집은 `AdminSettingsHeader`, 빈 목록과 조회 실패는 `EmptyState`와 `ErrorState`를 우선 검토한다.
- 글자·여백·간격·모서리·그림자는 Tailwind 기본 규격과 `styles/tokens.css`의 역할 토큰을 쓴다. 임의 값 대신 `text-micro`, `gap-2.5`, `rounded-modal`, `shadow-sm` 등을 사용한다. 새 규격을 추가하면 `cn()`의 병합 설정과 디자인 시스템 표도 맞춘다.
- 관리자 목록은 `components/admin/UserManagement.tsx`의 `AdminSectionHeader`, `DataTable`, `AdminTableFooter` 조합을 참고한다. 이미지 표시와 필터를 바꿀 때는 [갤러리 지침](.agent-kit/references/gallery.md)을 읽는다.
- 검증은 위의 「테스트와 검증」을 우선하고, 프로젝트에 `verify` 스킬이 있으면 해당 절차를 따른다. 컴포넌트 테스트 대신 화면 분기는 순수 함수 단위 테스트로, 핵심 사용자 흐름은 Playwright로 확인한다.
- 수정 직후와 커밋 전에 같은 UI 규칙을 검사한다. Claude Code(`.claude/settings.json`), Codex(`.codex/hooks.json`), Antigravity CLI(`.agents/hooks.json`)의 훅이 위반을 바로 돌려주므로 그 자리에서 고친다. Codex는 `/hooks`에서 프로젝트 훅을 한 번 신뢰해야 한다. Antigravity CLI는 훅을 `.agents` 폴더에서 실행하므로 명령 경로가 `../`로 시작한다. 커밋 전에는 nemo-ui에서 받은 파일이 원본과 같은지도 확인한다(`ui:check`). 걸리면 앱에서 고친 내용을 되돌리고 nemo-ui에서 고쳐 `ui:update`로 받는다.

### 디자인 변경을 어디서 고치나

| 바꾸려는 것 | 고치는 곳 |
| --- | --- |
| 페이지 배치, 제품 컴포넌트, 문구 | 이 저장소 |
| `styles/tokens.css`에 정의된 토큰(제품 전용) | 이 저장소의 `styles/tokens.css` |
| `styles/nemo.css`에 정의된 토큰(테마의 색·모서리·그림자·글꼴) | nemo-ui `src/themes/imagen/tokens.css` |
| 공통 컴포넌트에 테마별로 붙는 클래스 | nemo-ui `src/themes/imagen/appearance.ts` |
| 공통 컴포넌트의 구조·props, 새 공통 컴포넌트 | nemo-ui `src/components/ui`와 `stories` |

- 토큰은 접두사(`--ref-*`·`--sys-*`·`--comp-*`)가 아니라 정의된 파일로 구분한다. 같은 접두사가 두 곳에 다 있다.
- 공통 컴포넌트를 고치면 nemo-ui `nemo-ui.json`에 그 파일이 등록된 앱에 함께 반영된다. 새 공통 컴포넌트는 `nemo-ui.json`의 `imagen` 목록에 등록해야 `ui:update`가 받아 온다.
- nemo-ui에서 `src/themes/imagen`만 고치면 다른 앱의 화면은 바뀌지 않는다.
- nemo-ui에서 고칠 변경을 제품 토큰이나 화면별 클래스로 덮어써 우회하지 않는다. nemo-ui 저장소를 열 수 없으면 필요한 변경(파일, 토큰 이름, 값)을 정리해 알리고 이 저장소에서 할 수 있는 부분만 한다.
- 순서는 nemo-ui 수정·머지 → `npm run ui:update` → 이 저장소의 화면 수정이다.
<!-- agent-kit:end -->
