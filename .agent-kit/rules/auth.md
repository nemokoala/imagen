---
description: 인증, 가입 약관 동의, 탈퇴, 사용자 정보를 바꿀 때
paths:
  - "lib/services/auth/**"
  - "lib/user/**"
  - "app/api/auth/**"
  - "app/api/users/**"
  - "components/auth/**"
  - "queries/auth/**"
  - "messages/*/legal.json"
---

## 가입 약관 동의

- 가입할 때 필수 셋(만 14세 이상, 이용약관, 개인정보 수집·이용)과 선택 하나(서비스 안내 메일 수신)를 받는다. 화면은 `SignupConsentForm`(`components/auth/`, 항목은 `SignupConsentFields`)을 이메일 가입의 약관 동의 모달과 소셜 동의 화면이 함께 쓰고, 값 모양은 `SignupConsent`(`lib/user/consent.ts`)다. 이메일 가입은 폼이 길어지지 않게 폼에 동의 항목을 두지 않고, 입력 검사를 통과하면 모달을 띄워 동의를 받은 뒤 보낸다. 가입이 실패하면(이미 쓰는 이메일 등) 모달을 닫고 폼 위에 오류를 보이며, 고른 동의 항목은 남긴다. 서버는 `readSignupConsent`로 필수 셋이 정확히 `true`일 때만 가입시키고(`CONSENT_REQUIRED` 400), 시각은 서버가 받은 때로 `termsAgreedAt`·`termsVersion`(`LEGAL_VERSION`)·`emailNoticeAgreedAt`에 남긴다. 이 기능 전에 가입한 계정은 비어 있고, 다시 동의받는 화면은 두지 않는다.
- **소셜(카카오·Google) 가입은 동의를 받은 뒤 계정을 만든다.** 콜백의 `loginWithKakao`·`loginWithGoogle`은 이미 가입한 계정이면 로그인시키고, 처음 온 계정이면 만들지 않고 null을 돌려준다. 콜백은 프로필(`SocialProfile`: 공급자, 회원번호·sub, 이메일, 이름, 사진)을 서명한 단기 쿠키(`socialSignup`, 경로 `/api/auth/social`, 30분, `type: "social-signup"`)에 두고 `/auth/social/consent`로 보낸다. 동의 화면이 `POST /api/auth/social/signup`으로 동의를 보내면 `signUpWithSocial`이 계정을 만들고 로그인시킨 뒤 쿠키를 지운다. 서버에 따로 저장하지 않으므로 동의하지 않고 떠나면 아무것도 남지 않는다.
  - 가입시킬 수 없는 계정은 동의 화면에 가기 전에 콜백에서 알린다. 같은 이메일의 다른 방식 계정(409, 동의하는 사이 생긴 경우도 `signUpWithSocial`이 다시 본다), 이메일 인증을 마치지 않은 Google 계정(400)이다. 쿠키에는 이 확인을 마친 프로필만 담는다.
  - 닉네임은 계정 이름을 쓰되 규칙(2~50자, 탈퇴 표시 이름 아님)에 맞지 않으면 `카카오_<회원번호>`·`구글_<sub>`으로 하고(`socialNicknameCandidate`), 겹치면 `_1`부터 붙인다.
  - 확인한 뒤 만들기 전에 다른 가입이 끼어들어 유니크(P2002)에 걸리면 무엇이 생겼는지 다시 조회해 가른다. DB는 먼저 검사한 인덱스 하나만 알려 주고, 같은 계정의 두 요청은 ID·이메일·닉네임이 한꺼번에 겹치기 때문이다. 같은 소셜 계정(동의 버튼 두 번)이면 409 `SOCIAL_ALREADY_REGISTERED`, 같은 이메일이면 409 `EMAIL_ALREADY_EXISTS`, 둘 다 아니면 닉네임이라 다음 번호로 다시 만든다(3번까지).
  - 동의 화면은 뜰 때 `GET /api/auth/social/signup`으로 기다리는 가입을 묻는다. 없으면 오류 대신 `{ pending: null }`이다. 401을 쓰면 `FetchUtil`이 토큰 갱신을 시도하고 실패하면 서버 액션(`removeCookie`)을 불러 로드 중 서버 액션 금지(`e2e/page-load.spec.ts`)에 걸린다. 가입 요청에서 쿠키가 없으면 410이다.
  - 소셜 로그인을 더 붙일 때도 콜백에서 계정을 만들지 않는다. `SocialProvider`에 공급자를 넣고 `signUpWithSocial`이 ID 칸을 고르게 한 뒤, 같은 쿠키와 동의 화면을 쓴다.
- **안내 메일 수신**은 선택이고 광고를 보내지 않는다. 인증 메일과 약관 변경 같은 법정 고지는 이 값과 상관없이 보낸다. 프로필 수정의 스위치가 `PATCH /api/users/me`의 `emailNotice`(`"true"`·`"false"`)로 바꾸며, 켠 채로 다시 저장하면 처음 동의한 시각을 둔다(`nextEmailNoticeAgreedAt`).
  - 카카오가 이메일을 주지 않은 계정의 자리 표시 주소(`kakao_<회원번호>@kakao.com`, `kakaoPlaceholderEmail`)와 탈퇴 주소는 가입한 사람의 주소가 아니다. `canReceiveNoticeEmail`이 false이면 항목을 보이지 않고 동의를 보내도 남기지 않는다. 안내 메일을 보내는 기능을 만들 때도 `emailNoticeAgreedAt`과 이 함수를 함께 본다.
- 이용약관(`/terms`)·개인정보 처리방침(`/privacy`) 문구는 `messages/<언어>/legal.json`(`legal` 네임스페이스)에 있고, `components/legal/TermsDocument`·`PrivacyDocument` 서버 컴포넌트가 `getTranslations`로 읽어 그린다. 다른 화면 문구처럼 두 언어의 키·값 자리가 `messages.test.ts`로 맞춰지는지 검사된다. 레이아웃은 `legal`을 클라이언트로 보내지 않는다(긴 문서가 모든 페이지 HTML에 실리지 않게, `metadata`와 같은 처리). 수집 항목·외부 서비스(AI 공급자, Firebase, Sentry, Discord, 메일)·탈퇴 처리가 바뀌면 두 언어의 `legal.json`과 가입 화면의 요약(`auth.consent.privacy*`)을 함께 고치고 `LEGAL_VERSION`을 새 시행일로 올린다. 운영자·보호책임자는 `LEGAL_OPERATOR`(`constants/legal.constants.ts`)에 있다.

## 회원 탈퇴

- 프로필 수정 → **회원 탈퇴** → `DELETE /api/users/me` → `withdrawalService.withdraw`(`lib/services/auth/withdrawalService.ts`) 순서로 처리한다. 로컬 계정은 비밀번호를 다시 받고, 비밀번호가 없는 소셜(카카오·Google) 계정은 확인란만 받는다. 틀린 비밀번호는 로그인했던 브라우저의 로그인 실패와 같은 신뢰 칸에 센다. 이메일만 아는 사람이 로그인 창에서 잠근 익명 칸은 탈퇴를 막지 않는다(`docs/auth-attempt-limits.md`). 관리자 계정은 탈퇴할 수 없다(관리자가 모두 빠지면 관리자 화면에 들어갈 사람이 없다).
- **User 행은 지우지 않고 익명화한다.** 행을 지우면 `ImageJob`·`AttendanceCheckIn`이 cascade로 사라져 환불·지급 근거가 없어진다. `user.delete`를 쓰지 않는다.
  - email·nickname은 NOT NULL UNIQUE라 자리 표시 값(`withdrawnPlaceholders`)을 넣는다. 비밀번호·카카오 ID·Google ID·FCM 토큰·프로필 사진·안내 메일 동의를 비우고 `deletedAt`을 탈퇴 시각으로 채운다. 잔액은 `creditService.forfeitOnWithdrawal`이 원장에 탈퇴 소멸 행을 남기며 0으로 만든다. 가입 약관 동의 기록(`termsAgreedAt`)은 남긴다. 원래 이메일과 카카오·Google ID가 비므로 같은 계정으로 다시 가입하면 약관 동의부터 받는 새 계정으로 시작한다(재가입은 제한하지 않는다).
  - 세션·인증 메일 토큰·로그인 실패 기록(두 칸 모두, IP·브라우저)·받은 알림은 지운다. 생성 이미지·댓글·좋아요·출석·생성 요청 기록과 크레딧 원장은 남긴다. 원장 행에는 금액·작업 번호·시각만 있고, 원장이 사용자 행을 `Restrict`로 묶는다. 남에게 보낸 좋아요·댓글 알림은 받은 사람의 기록이라 남기고, 문구에 박힌 닉네임만 "탈퇴한 사용자"로 바꾼다. 탈퇴한 뒤 남은 이미지·댓글에 반응이 달려도 그 사람 앞으로는 알림을 만들지 않는다(`createNotification`).
  - 프로필 사진 폴더(`profiles/<id>`)는 커밋한 뒤 지운다. 생성 이미지 파일은 갤러리에 남으므로 지우지 않는다.
  - 카카오 연결 끊기(unlink)와 Google 토큰 철회는 아직 하지 않는다. 두 ID를 비우므로 다시 로그인하면 새 계정이 된다.
- **작성자 표시**: 탈퇴한 계정의 nickname 칸에는 자리 표시 값이 있으므로 그대로 내보내지 않는다. 작성자를 내보내는 쿼리는 `AUTHOR_SELECT`로 고르고 `toPublicAuthor`(`lib/user/withdrawn.ts`)로 바꿔 "탈퇴한 사용자"로 보낸다(이미지·댓글·알림·공개 프로필). 작성자를 내보내는 쿼리를 새로 만들 때도 이 둘을 쓴다.
  - "탈퇴한 사용자"로 시작하는 닉네임은 가입·프로필 수정에서 막는다(`isReservedNickname`). 소셜 가입은 그런 이름이면 `카카오_<회원번호>`·`구글_<sub>`으로 바꾼다(`socialNicknameCandidate`). 자리 표시 닉네임과 겹치면 탈퇴가 유니크 오류로 실패하고, 탈퇴한 사람의 댓글인 척할 수도 있기 때문이다.
- **남은 토큰**: 액세스 토큰은 서명만 보므로 다른 기기에 남은 토큰이 탈퇴 뒤에도 30분 동안 통과한다. 그래서 `getUserIdFromCookie`가 사용자 행의 `deletedAt`을 한 번 확인한다(PK 조회). 인증을 통과한 직후 탈퇴가 끼어드는 경우를 위해 생성 접수의 크레딧 차감, 출석 지급, 프로필 수정, FCM 토큰 저장도 `deletedAt: null` 조건으로 갱신한다. 사용자 행에 쓰는 코드를 새로 만들 때도 이 조건을 넣는다. 잔액 0만으로는 비용 0인 모델을 막지 못한다.
- **생성 요청**: 대기 작업은 탈퇴 트랜잭션에서 취소하고 다른 취소처럼 환불 행을 남긴 뒤, 남은 잔액 전부를 소멸시킨다(사용자에게 돌아가는 크레딧은 없다). 실행 중인 작업이 있으면 409로 거절한다. 끝날 때 탈퇴한 계정에 이미지를 저장하거나 크레딧을 돌려주기 때문이다. 잠금 순서는 작업 행 → 사용자 행으로 `closeWithRefund`·`failRunning`과 같게 두고 뒤집지 않는다. 생성 접수(`createJob`)는 사용자 행 → 작업 순서라 같은 사용자의 접수와 탈퇴가 겹치면 한쪽이 데드락(P2034)으로 되돌려진다. 상태는 어긋나지 않고, `errorHandler`가 P2034를 409 "잠시 후 다시 시도"로 바꾼다.

## Google 로그인

- 흐름: 버튼 → `GET /api/auth/google`(state 쿠키를 굽고 동의 화면으로) → Google → `GET /api/auth/google/callback`(state 비교 → 토큰 교환 → ID 토큰 확인 → `authService.loginWithGoogle`) → 이미 가입한 계정은 `/auth/google/callback` 페이지, 처음 온 계정은 약관 동의 화면(`/auth/social/consent`, 위 "가입 약관 동의"). 로직은 `googleAuthService`에 있고 라우트는 결과 경로로 리다이렉트만 한다.
- state 쿠키(`GOOGLE_OAUTH_STATE_COOKIE`)는 HttpOnly·SameSite=Lax·경로 `/api/auth/google`·10분이다. 콜백은 비교하기 전에 지워서 한 번만 쓴다. 맞지 않으면 토큰을 요청하지 않는다(로그인 CSRF 방지).
- ID 토큰은 토큰 엔드포인트에서 TLS로 직접 받으므로 서명 대신 `iss`·`aud`·`exp`만 확인한다(`parseIdToken`). 범위는 `openid email profile`뿐이다. 이 범위만 쓰면 앱 게시에 보안 심사가 필요 없다.
- 계정은 `googleId`(ID 토큰의 `sub`)로 찾는다. 처음 가입은 `email_verified === true`인 계정만 받고, 같은 이메일의 다른 계정이 있으면 카카오처럼 409로 막는다(자동으로 잇지 않는다). 두 확인은 동의 화면으로 보내기 전에 한다.
- OAuth 클라이언트는 Firebase와 같은 GCP 프로젝트(`imagegen-36630`)의 웹 클라이언트 하나다. 로컬과 운영의 리디렉션 URI를 둘 다 등록했다. `GOOGLE_CLIENT_ID`·`GOOGLE_CLIENT_SECRET`은 같고 `GOOGLE_REDIRECT_URI`만 환경마다 다르다(`http://localhost:3000/api/auth/google/callback`, `https://imagen.nemokoala.com/api/auth/google/callback`). 다른 호스트(127.0.0.1, LAN IP)로 연 화면에서는 state 쿠키가 콜백 호스트로 가지 않아 실패한다.

## 로그인·인증 메일 시도 제한

- 로그인·탈퇴 확인·인증 메일 재발송·가입의 시도 제한 규칙, 칸 두 개로 세는 계정 잠금, 신뢰 브라우저 쿠키, IP 판별, 알려진 한계는 `docs/auth-attempt-limits.md`에 있다. 정책이나 한도를 바꾸면 그 문서도 같이 고친다.
- 한도는 `constants/auth.constants.ts`의 `AUTH_ATTEMPT_LIMITS`에서만 바꾼다.
- 계정 잠금(`passwordAttemptService.verify`)의 잠금 순서 User → LoginAttempt를 뒤집지 않는다. 뒤집으면 탈퇴 트랜잭션(작업 → User → …)과 엇갈려 데드락이 날 수 있다.
- 비밀번호가 틀렸을 때 트랜잭션 안에서 던지지 않는다. 방금 넣은 실패 기록이 롤백된다. `verify`가 false를 돌려주고 호출부가 커밋 뒤에 던진다.
- 앱으로 넘기는 nginx server 블록이나 location을 새로 만들면 `proxy_set_header X-Forwarded-For $remote_addr;`를 넣는다. 설정이 레포 밖에 있어 빠뜨리기 쉽고, 빠뜨리면 IP 제한이 꺼진다.
- IP 제한과 재발송 간격은 메모리(`rateLimiter`)에 세므로 프로세스가 하나(PM2 fork 1개)라는 전제다. 프로세스를 늘리면 프로세스마다 따로 센다.
