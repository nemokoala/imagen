---
description: 갤러리 이미지 표시·썸네일이나 카테고리 추천(Gemini 결정 모델)을 바꿀 때
paths:
  - "components/gallery/**"
  - "lib/services/image/thumbnailService.ts"
  - "lib/services/category/**"
  - "lib/services/geminiDecisionService.ts"
  - "app/api/categories/**"
  - "scripts/generate-thumbnails.ts"
---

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

## 카테고리 추천 (Gemini 결정 모델)

- `app/api/categories/suggest/route.ts` → `lib/services/category/categoryService.ts` → `lib/services/category/decisionCategoryService.ts` 순서로 처리한다.
- Gemini Decisions API(`POST /v1beta/decisions`, 모델 `gemini-decision-2`, 2026-12 기준 Preview)를 쓴다. 호출은 선정성 필터와 함께 쓰는 `askNoul`(`lib/services/geminiDecisionService.ts`)이 한다. 생성형 호출(`generateContent`)과 다른 엔드포인트이고, 키는 `GEMINI_API_KEY`를 `x-goog-api-key` 헤더로 보낸다. 입력 100만 토큰당 $0.10이고 출력은 과금하지 않는다(카테고리 12개 기준 요청당 약 1,000토큰).
- 카테고리는 DB에서 동적으로 읽는다. 카테고리마다 `noul`(예일 확률) 질문을 하나씩 만들어 한 번에 보내고, `MATCH_THRESHOLD = 0.5` 이상 중 점수가 높은 최대 3개를 추천한다. 따라서 결과는 0~3개일 수 있다. 질문은 서로를 보지 못하고 각각 평가된다.
- 기준값 0.5는 JEV에서 옮겨 온 값이다. 2026-12-20 표본 프롬프트 16개로 비교했을 때 추천이 거의 같았고, 결정 모델은 프롬프트에 없는 "실사" 같은 화풍을 덜 붙였다. 함께 보내는 질문 수(카테고리 수)가 바뀌면 점수가 조금 움직이므로, 카테고리를 크게 늘리거나 모델을 바꾸면 다시 비교한다.
- 관리자 `categoryEnabled`가 꺼져 있으면 추천하지 않는다. `GEMINI_API_KEY`가 없거나 결정 모델 호출이 실패하면(입력 차단으로 답이 비어 와도) 기존 Gemini/Ollama 추천으로 전환한다. 이미지 생성용 프롬프트 변환은 기존 LLM 설정을 사용한다.
- 결정 모델 호출(`askNoul`)은 `geminiLlmService`의 프로세스 요청 한도(`GEMINI_REQUEST_LIMIT`)를 쓰지 않는다. 추천은 아래 사용자별 횟수 제한이 따로 있고, 함께 세면 번역·보정이 쓸 한도를 추천이 먼저 쓴다.
- 선정성 필터(`promptSafetyService`)도 같은 결정 모델을 쓰지만 필터 스위치와 카테고리 추천은 독립적이다. 필터가 꺼져 있어도 추천이 켜져 있으면 결정 모델 호출이 발생한다.
- 추천 API는 로그인한 사용자만 쓴다(`getUserIdFromCookie`). 요청마다 유료 Gemini나 Ollama를 부르기 때문이다.
- 사용자별 횟수 제한은 `CATEGORY_SUGGEST_RATE_LIMITS`(`constants/category.constants.ts`, 1분 20번·1시간 200번)이고 넘으면 429다. 메모리(`rateLimiter`)에 세므로 프로세스가 하나라는 전제다. 생성 버튼은 추천 실패를 무시하고 카테고리 없이 생성한다.
- 프롬프트는 앞 `CATEGORY_SUGGEST_PROMPT_MAX_CHARS`(1000자)만 LLM에 보낸다. 긴 프롬프트도 정상 입력이라 오류로 막지 않는다.
