---
description: 프롬프트 보정·번역(llmService, jobPromptEnhancer), LLM 설정, 보정 스위치 화면을 고칠 때
paths:
  - "lib/services/prompt/**"
  - "lib/services/llmService*"
  - "lib/services/geminiLlmService.ts"
  - "lib/services/ollamaService.ts"
  - "lib/services/image/jobs/jobPromptEnhancer.ts"
  - "lib/services/admin/llmSettingsService*"
  - "app/api/prompt-enhancement/**"
  - "app/api/admin/llm-settings/**"
  - "components/image-gen/PromptEnhanceSwitch.tsx"
  - "components/admin/LlmSettings.tsx"
  - "constants/prompt.constants.ts"
---

## 프롬프트 보정

설계 배경은 `docs/generation-requests.md`의 「프롬프트 보정」에 있다. 동작을 바꾸면 그 문서도 같이 고친다.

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
