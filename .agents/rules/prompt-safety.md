---
trigger: model_decision
description: "선정성 필터(promptSafetyService)를 고치거나 이미지 모델을 추가할 때. 대상 파일: lib/services/image/promptSafetyService*, lib/services/geminiDecisionService.ts, constants/model.constants.ts"
---

## 선정성 프롬프트 필터

- 관리자 **LLM 모델 설정 → 선정성 프롬프트 필터**가 `LlmSettings.sexualContentFilterEnabled`를 변경한다. Prisma 기본값은 `false`다.
- `lib/services/image/promptSafetyService.ts`에서 생성·편집 요청의 원문 프롬프트를 검사한다. Gemini 결정 모델(`askNoul`, `lib/services/geminiDecisionService.ts`)의 `noul` 값이 `SEXUAL_CONTENT_THRESHOLD = 0.7` 이상이면 생성 전에 차단한다. Gemini가 입력 자체를 막으면(`prompt_feedback.block_reason`) 그것도 차단이다. `GEMINI_API_KEY` 누락·타임아웃·오류가 발생하면 대상 모델의 요청을 503으로 중단한다.
- 검사 대상은 `constants/model.constants.ts`의 `NSFW_CAPABLE_MODELS`에만 둔다. 현재는 `Model.QWEN_IMAGE_21` 하나이며 Qwen 생성과 Qwen 편집에서 검사한다. 다른 모델은 필터 설정 DB 조회와 선정성 검사 호출을 모두 생략한다. NSFW 생성 가능 모델이 추가되면 이 목록을 함께 갱신한다.
- 필터는 입력 텍스트 검사다. 생성 이미지 자체의 내용까지 검증했다고 간주하지 않는다.
