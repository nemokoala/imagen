---
description: 클라우드 모델 생성이나 편집 모델 선택에 걸리는 변경을 할 때
paths:
  - "lib/services/image/jobs/**"
  - "lib/services/image/editRequestService*"
  - "app/api/generate-image/**"
  - "app/api/edit-image/**"
  - "app/api/image-jobs/**"
  - "components/image-gen/**"
  - "queries/image/jobs.ts"
  - "constants/model.constants.ts"
---

## 클라우드 모델 생성과 이미지 편집 모델

흐름도·실패 시나리오·화면 동작은 `docs/generation-requests.md`에 있다. 동작을 바꾸면 그 문서도 같이 고친다.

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
