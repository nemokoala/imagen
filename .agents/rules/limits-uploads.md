---
trigger: model_decision
description: "클라우드 한도, 업로드 공개 범위, 워커 환경 변수를 바꿀 때. 대상 파일: lib/services/admin/cloudLimitService*, app/api/admin/cloud-limit/**, lib/services/upload/**, app/api/uploads/**, lib/services/image/jobs/**"
---

## 클라우드 한도, 업로드, 워커 환경 변수

- **하루 한도**: 관리자 **크레딧 비용 설정 → 클라우드 생성 한도**가 `credit_settings.cloudDailyLimit`을 바꾼다(기본 5, `null`이면 제한 없음, 0이면 막음). 클라우드 모델(`CLOUD_MODELS`)을 모두 합쳐 KST 하루(`kstDayStart`)에 접수한 클라우드 작업 중 성공·진행 중인 것만 센다. 실패해 환불한 작업은 세지 않는다.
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
