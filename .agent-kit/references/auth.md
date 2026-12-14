## 회원 탈퇴

- 프로필 수정 → **회원 탈퇴** → `DELETE /api/users/me` → `withdrawalService.withdraw`(`lib/services/auth/withdrawalService.ts`) 순서로 처리한다. 로컬 계정은 비밀번호를 다시 받고, 비밀번호가 없는 소셜(카카오·Google) 계정은 확인란만 받는다. 틀린 비밀번호는 로그인했던 브라우저의 로그인 실패와 같은 신뢰 칸에 센다. 이메일만 아는 사람이 로그인 창에서 잠근 익명 칸은 탈퇴를 막지 않는다(`docs/auth-attempt-limits.md`). 관리자 계정은 탈퇴할 수 없다(관리자가 모두 빠지면 관리자 화면에 들어갈 사람이 없다).
- **User 행은 지우지 않고 익명화한다.** 행을 지우면 `ImageJob`·`AttendanceCheckIn`이 cascade로 사라져 환불·지급 근거가 없어진다. `user.delete`를 쓰지 않는다.
  - email·nickname은 NOT NULL UNIQUE라 자리 표시 값(`withdrawnPlaceholders`)을 넣는다. 비밀번호·카카오 ID·Google ID·FCM 토큰·프로필 사진을 비우고 크레딧을 0으로, `deletedAt`을 탈퇴 시각으로 채운다. 원래 이메일과 카카오·Google ID가 비므로 같은 계정으로 다시 가입하면 새 계정으로 시작한다(재가입은 제한하지 않는다).
  - 세션·인증 메일 토큰·로그인 실패 기록(두 칸 모두, IP·브라우저)·받은 알림은 지운다. 생성 이미지·댓글·좋아요·출석·생성 요청 기록은 남긴다. 남에게 보낸 좋아요·댓글 알림은 받은 사람의 기록이라 남기고, 문구에 박힌 닉네임만 "탈퇴한 사용자"로 바꾼다. 탈퇴한 뒤 남은 이미지·댓글에 반응이 달려도 그 사람 앞으로는 알림을 만들지 않는다(`createNotification`).
  - 프로필 사진 폴더(`profiles/<id>`)는 커밋한 뒤 지운다. 생성 이미지 파일은 갤러리에 남으므로 지우지 않는다.
  - 카카오 연결 끊기(unlink)와 Google 토큰 철회는 아직 하지 않는다. 두 ID를 비우므로 다시 로그인하면 새 계정이 된다.
- **작성자 표시**: 탈퇴한 계정의 nickname 칸에는 자리 표시 값이 있으므로 그대로 내보내지 않는다. 작성자를 내보내는 쿼리는 `AUTHOR_SELECT`로 고르고 `toPublicAuthor`(`lib/user/withdrawn.ts`)로 바꿔 "탈퇴한 사용자"로 보낸다(이미지·댓글·알림·공개 프로필). 작성자를 내보내는 쿼리를 새로 만들 때도 이 둘을 쓴다.
  - "탈퇴한 사용자"로 시작하는 닉네임은 가입·프로필 수정·카카오 가입에서 막는다(`isReservedNickname`). Google 가입은 그런 이름이면 `구글_<sub>`으로 바꾼다(`socialNicknameCandidate`). 자리 표시 닉네임과 겹치면 탈퇴가 유니크 오류로 실패하고, 탈퇴한 사람의 댓글인 척할 수도 있기 때문이다.
- **남은 토큰**: 액세스 토큰은 서명만 보므로 다른 기기에 남은 토큰이 탈퇴 뒤에도 30분 동안 통과한다. 그래서 `getUserIdFromCookie`가 사용자 행의 `deletedAt`을 한 번 확인한다(PK 조회). 인증을 통과한 직후 탈퇴가 끼어드는 경우를 위해 생성 접수의 크레딧 차감, 출석 지급, 프로필 수정, FCM 토큰 저장도 `deletedAt: null` 조건으로 갱신한다. 사용자 행에 쓰는 코드를 새로 만들 때도 이 조건을 넣는다. 잔액 0만으로는 비용 0인 모델을 막지 못한다.
- **생성 요청**: 대기 작업은 탈퇴 트랜잭션에서 취소하고 환불하지 않는다(같은 트랜잭션에서 잔액을 0으로 만든다). 실행 중인 작업이 있으면 409로 거절한다. 끝날 때 탈퇴한 계정에 이미지를 저장하거나 크레딧을 돌려주기 때문이다. 잠금 순서는 작업 행 → 사용자 행으로 `closeWithRefund`·`failRunning`과 같게 두고 뒤집지 않는다. 생성 접수(`createJob`)는 사용자 행 → 작업 순서라 같은 사용자의 접수와 탈퇴가 겹치면 한쪽이 데드락(P2034)으로 되돌려진다. 상태는 어긋나지 않고, `errorHandler`가 P2034를 409 "잠시 후 다시 시도"로 바꾼다.

## Google 로그인

- 흐름: 버튼 → `GET /api/auth/google`(state 쿠키를 굽고 동의 화면으로) → Google → `GET /api/auth/google/callback`(state 비교 → 토큰 교환 → ID 토큰 확인 → `authService.loginWithGoogle`) → `/auth/google/callback` 페이지. 로직은 `googleAuthService`에 있고 라우트는 결과 경로로 리다이렉트만 한다.
- state 쿠키(`GOOGLE_OAUTH_STATE_COOKIE`)는 HttpOnly·SameSite=Lax·경로 `/api/auth/google`·10분이다. 콜백은 비교하기 전에 지워서 한 번만 쓴다. 맞지 않으면 토큰을 요청하지 않는다(로그인 CSRF 방지).
- ID 토큰은 토큰 엔드포인트에서 TLS로 직접 받으므로 서명 대신 `iss`·`aud`·`exp`만 확인한다(`parseIdToken`). 범위는 `openid email profile`뿐이다. 이 범위만 쓰면 앱 게시에 보안 심사가 필요 없다.
- 계정은 `googleId`(ID 토큰의 `sub`)로 찾는다. 처음 가입은 `email_verified === true`인 계정만 받고, 같은 이메일의 다른 계정이 있으면 카카오처럼 409로 막는다(자동으로 잇지 않는다).
- OAuth 클라이언트는 Firebase와 같은 GCP 프로젝트(`imagegen-36630`)의 웹 클라이언트 하나다. 로컬과 운영의 리디렉션 URI를 둘 다 등록했다. `GOOGLE_CLIENT_ID`·`GOOGLE_CLIENT_SECRET`은 같고 `GOOGLE_REDIRECT_URI`만 환경마다 다르다(`http://localhost:3000/api/auth/google/callback`, `https://imagen.nemokoala.com/api/auth/google/callback`). 다른 호스트(127.0.0.1, LAN IP)로 연 화면에서는 state 쿠키가 콜백 호스트로 가지 않아 실패한다.

## 로그인·인증 메일 시도 제한

- 로그인·탈퇴 확인·인증 메일 재발송·가입의 시도 제한 규칙, 칸 두 개로 세는 계정 잠금, 신뢰 브라우저 쿠키, IP 판별, 알려진 한계는 `docs/auth-attempt-limits.md`에 있다. 정책이나 한도를 바꾸면 그 문서도 같이 고친다.
- 한도는 `constants/auth.constants.ts`의 `AUTH_ATTEMPT_LIMITS`에서만 바꾼다.
- 계정 잠금(`passwordAttemptService.verify`)의 잠금 순서 User → LoginAttempt를 뒤집지 않는다. 뒤집으면 탈퇴 트랜잭션(작업 → User → …)과 엇갈려 데드락이 날 수 있다.
- 비밀번호가 틀렸을 때 트랜잭션 안에서 던지지 않는다. 방금 넣은 실패 기록이 롤백된다. `verify`가 false를 돌려주고 호출부가 커밋 뒤에 던진다.
- 앱으로 넘기는 nginx server 블록이나 location을 새로 만들면 `proxy_set_header X-Forwarded-For $remote_addr;`를 넣는다. 설정이 레포 밖에 있어 빠뜨리기 쉽고, 빠뜨리면 IP 제한이 꺼진다.
- IP 제한과 재발송 간격은 메모리(`rateLimiter`)에 세므로 프로세스가 하나(PM2 fork 1개)라는 전제다. 프로세스를 늘리면 프로세스마다 따로 센다.
