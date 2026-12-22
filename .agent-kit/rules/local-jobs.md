---
description: 생성·편집 API나 작업 대기열(lib/services/image/jobs/), 로컬 서버 호출, 워커 복구, 편집 입력, 이미지 비율을 고칠 때
paths:
  - "lib/services/image/jobs/**"
  - "lib/services/image/editRequestService*"
  - "lib/services/image/qwenImageService.ts"
  - "app/api/generate-image/**"
  - "app/api/edit-image/**"
  - "app/api/image-jobs/**"
  - "components/image-gen/**"
  - "queries/image/jobs.ts"
---

## 로컬 모델 작업 대기열

- 코드는 `lib/services/image/jobs/`에 있다.
  - `imageJobService`: 접수·조회·취소·환불
  - `imageJobWorker`: 처리 루프. `instrumentation.ts`에서 시작한다.
  - `localRunners`: 모델별 실행
  - `comfyClient`: ComfyUI 제출과 결과 대기
  - `localServer`: 에러 분류와 `localFetch`
  - `localHealth`: 서버 상태 캐시
  - `jobInputs`: 편집 입력 이미지 저장·읽기·삭제
  - `cloudJobRunner`·`cloudRunners`: 클라우드 모델 접수 즉시 실행과 공급자 호출([클라우드 작업 지침](cloud-jobs.md))
  - `jobPromptEnhancer`: 실행할 때 프롬프트·편집 지시문 보정과 결과 저장·재사용([프롬프트 보정 지침](prompt-enhance.md))
- AI 서버 호출은 `localFetch`·`readLocalJson`·`readLocalBuffer`로 한다.
  - 서버에 닿지 않으면 `LocalServerUnavailableError`다. 작업을 대기열로 되돌린다.
  - 서버가 거절하거나 생성에 실패하면 `GenerationFailedError`다. 실패로 끝내고 환불하며, 메시지는 사용자에게 그대로 보인다.
- ComfyUI `prompt_id`는 `externalId`에 저장해 두고, 재시작 뒤에는 다시 제출하지 않고 이어서 기다린다. 작업 완료는 가져갈 때 늘린 `attempts`(펜싱 토큰)가 그대로일 때만 기록된다.
- 워커는 프로세스 하나에서만 돈다는 전제다(PM2 fork 1개). 같은 DB를 보는 프로세스가 더 있으면 하나만 남기고 나머지는 `IMAGE_JOB_WORKER_ENABLED=false`로 끈다.
- 실패·취소·만료 기록은 지우지 않는다. 크레딧 원장(`CreditTransaction`)의 차감·환불 행이 작업을 가리키고(`Restrict`), 무엇이 왜 실패했는지는 이 기록에만 있다.
- 편집 입력(원본·참고·마스크)은 접수할 때 `UPLOAD_PATH/job-inputs/<uuid>/`에 저장하고 `ImageJob.inputs`에 파일 이름만 둔다. 배포 때 앱 폴더가 바뀌므로 생성 이미지와 같은 `UPLOAD_PATH` 아래에 둔다.
  - 작업이 끝나면(완성·실패·취소·만료) 입력 파일을 지운다. 대기열로 되돌릴 때는 남긴다. 지우지 못하고 남은 폴더는 워커가 한 시간마다 정리한다.
  - `ImageJob.model`은 `Qwen-Image-2.1`(Nano Banana 편집은 `nano-banana`) 그대로 둔다. 갤러리에 저장하는 이미지 모델명만 `Qwen-Image-2.1-Edit`·`nano-banana-edit`다. 작업 모델을 바꾸면 헬스체크·크레딧·모델 켜짐 확인이 모두 빗나간다.
  - 지시문 번역과 ComfyUI 업로드는 AI 서버가 켜져 있어야 하므로 실행할 때 한다. `<imageN>` 슬롯 검증처럼 사용자가 고칠 수 있는 오류는 접수할 때 막는다.
  - 편집 결과는 원본 비율을 그대로 따른다. 자르거나 정해진 비율로 맞추지 않는다. 접수할 때는 `ratio`를 1:1로 두고, 완성할 때 실제 크기를 `size`에, 1:1·9:16·16:9 중 가장 가까운 값을 `ratio`에 넣는다(`closestRatio`, `imageDimensions.ts`).
  - Nano Banana 편집은 정해진 비율 목록으로만 출력하므로 원본에 가장 가까운 비율(`closestGeminiAspectRatio`)로 요청한다. 2:3 원본 → 832x1248처럼 원본 비율과 거의 같지만 정확히 같지는 않을 수 있다. 결과는 JPEG로 오므로 크기는 `sharp`로 읽는다(`readImageSize`).
  - 그래서 `ratio`는 갤러리 비율 필터용 분류일 뿐이다. 3:4 사진은 "9:16"으로 걸러진다. 이미지 틀(갤러리 카드·상세·생성 결과)은 `ratio`가 아니라 `size`로 잡는다(`parseAspectRatio`). 생성 페이지는 결과가 나오기 전에는 원본 비율로 틀을 그린다.
