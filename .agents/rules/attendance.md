---
trigger: model_decision
description: "주간 출석이나 출석 보상을 바꿀 때. 대상 파일: lib/services/attendance/**, app/api/attendance/**, app/api/admin/attendance/**, components/attendance/**, queries/attendance/**"
---

## 주간 출석

- 매주 월요일 00:00 ~ 일요일 23:59(KST, `Asia/Seoul`) 주기로 하루 1회 출석 크레딧(`User.credits`)을 지급한다. 월요일 00:00 KST에 도장판이 초기화되며 이월은 없다.
- **KST 날짜 키 규칙**: 서버·MySQL 시간대에 기대지 않고 `lib/date/kst.ts`의 순수 함수(`toKstDateKey`, `weekStartOf`, `addDays`)로 `"YYYY-MM-DD"` 문자열 키를 계산한다. DB에도 `DateTime`/`@db.Date` 대신 `VARCHAR(10)` 문자열(`dateKey`)로 저장한다. 오늘 날짜는 항상 서버가 정하고 클라이언트가 보낸 날짜를 받지 않는다.
- **트리거 위치**: 리프레시 토큰이 14일 유지되어 사용자는 매일 로그인하지 않고, `AuthProvider`도 localStorage에 사용자 정보가 있으면 `/api/users/me`를 다시 호출하지 않는다. 따라서 로그인·토큰 갱신·GET 경로에 지급을 숨기지 않고, `app/[locale]/layout.tsx`의 `AuthProvider`·`ModalProvider` 안에 마운트한 `AttendanceChecker`가 인증이 확인된 뒤 `POST /api/attendance`를 호출한다. `visibilitychange`로 탭이 다시 보일 때 KST 날짜 키가 바뀌었으면 다시 확인한다.
- **중복 지급 방지**: 이미 받은 날은 트랜잭션 전에 이번 주 기록으로 걸러 바로 돌려주어 불필요한 쓰기와 잠금을 줄이지만, 동시에 들어온 첫 요청은 앞단 검사를 함께 통과하므로 실제 방어는 여전히 유니크 제약이다. `AttendanceCheckIn`의 `@@unique([userId, dateKey])`와 `prisma.$transaction`으로 `User` 행 잠금(`creditService.lockUser`, 탈퇴한 계정이면 401) → 이번 주 기존 출석 수 계산(6회면 7번째 개근 보너스 포함) → 기록 생성 → 보상 지급(`creditService.grantAttendanceReward`, 원장에 출석 기록을 가리키는 한 줄) 순서로 원자적으로 처리한다. 자식 행을 먼저 INSERT하면 InnoDB FK 검사로 부모 `User` 행에 S 잠금이 걸려 동시 요청에서 `User` X 잠금 승격 시 데드락(1213)이 발생할 수 있으므로, `User` X 잠금을 먼저 잡아 같은 사용자 요청을 직렬화한다. 이미 출석한 날이면 기록 생성의 유니크 충돌(`P2002`)로 트랜잭션째 롤백되며, 오류로 던지지 않고 "오늘 이미 받음" 상태로 돌려준다.
- **출석 기록 삭제 금지**: 크레딧 원장(`CreditTransaction`)의 출석 보상 행이 기록을 가리키므로(`Restrict`, 출석 기록당 한 줄) 지우지 않는다. `reward`에는 보너스를 포함한 실제 지급액을 저장한다.
- **알림 기록**: 지급이 커밋된 뒤 `ATTENDANCE` 알림을 남겨 모달을 놓쳐도 알림 목록에서 다시 볼 수 있게 한다. 알림은 편의 기록이라 지급 트랜잭션 밖에서 만들고, 실패해도 로그만 남긴다(지급을 되돌리지 않는다). 사용자가 앱을 보고 있을 때 생기므로 FCM 푸시는 보내지 않는다(`notificationService.createSilentSystemNotification`).
- **기본 꺼짐 및 비용 조절**: `AttendanceSettings` 설정 행(id=1)은 기본값 `enabled=false`로 생성되어 배포 직후에는 꺼져 있다. 관리자는 **출석** 탭에서 켜기/끄기(끄면 즉시 중단, 기존 지급분은 회수 안 함), 일일 보상(`rewardPerDay`), 7일 개근 보너스(`weeklyBonus`)를 조정할 수 있으며, **크레딧 비용 설정**과 함께 전체 크레딧 수급을 조절한다.
