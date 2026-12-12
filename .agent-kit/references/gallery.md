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
