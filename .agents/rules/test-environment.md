---
trigger: model_decision
description: "DB·E2E·외부 연동 테스트를 쓰거나 돌릴 때. 대상 파일: e2e/**, test/**, **/*.db.test.ts, playwright.config.ts, vitest.config.mts"
---

## 테스트 환경

- 루트 `.env`와 `.env.local`의 `DATABASE_URL`은 실제 `imagen`이다. 테스트 DB 주소는 `test/database.ts`에서만 만든다(`.env.local` 주소에서 DB 이름만 바꾼다). DB를 만들고 지우는 명령은 이름이 `_test`·`_e2e`로 끝나고 호스트가 이 PC일 때만 실행된다.
- 두 테스트 DB는 실행할 때 DROP한 뒤 `prisma migrate deploy`로 새로 만들고, 끝나면 DROP한다. 그래서 테스트가 만든 계정·행을 하나씩 지우지 않아도 된다. `migrate reset`은 Prisma 6.19부터 AI 에이전트가 실행하면 거부하므로 쓰지 않는다.
- E2E는 `imagen_e2e`를 보는 `next dev`를 `127.0.0.1:3100`에 따로 띄운다. Next 16은 같은 폴더에서 `next dev`를 두 개 띄우지 못하게 잠그므로 개발 서버를 끈 뒤 돌린다.
- E2E 서버의 환경 변수는 `e2e/env.ts`에서 정한다. 외부로 나가는 환경 변수를 추가하면 여기에도 빈 값이나 닫힌 주소로 넣는다. 생성 대기열 워커는 꺼져 있다.
- E2E 테스트는 `@playwright/test`가 아니라 `e2e/support/test.ts`의 `test`를 쓴다. 브라우저 코드가 Firebase·Google Analytics에 실제 측정 ID로 보내는 요청을 끊는다.
- 처음 설치한 뒤 한 번 `npx playwright install chromium`으로 브라우저를 받는다.
- Vitest는 `.env.local`을 읽지 않는다. 그런데 `COMFYUI_URL`이 비면 코드가 `127.0.0.1:8188`(이 PC의 실제 ComfyUI)로 붙으므로, `vitest.config.mts`의 `SAFE_ENV`가 두 프로젝트 모두에서 외부 주소를 닫힌 주소로 덮는다. db 테스트는 `UPLOAD_PATH`를 임시 폴더로 돌린다(`test/db/uploadPath.ts`). 비워 두면 실제 `uploads/`에 쓰고 워커의 정리가 실제 `job-inputs`를 지운다.
- 테스트에서 AI 서버·공급자 호출 모듈(`localHealth`·`localRunners`·`cloudRunners`)은 factory를 준 `vi.mock`으로 바꾼다. 오류 클래스는 모킹하지 않은 `localServer`에서 가져와야 워커의 `instanceof` 분기가 맞는다. 사용자·작업 행과 초기화는 `test/db/factories.ts`를 쓴다.
- 테스트 데이터로 외부 호출(Discord 웹훅, Gemini·OpenAI, FCM)이 나가지 않게, 테스트 프로세스에서는 해당 환경 변수를 비운다.
  - `next dev`는 `.env.local`을 스스로 읽지만 이미 있는 환경 변수는 덮지 않는다. 빈 값으로 넘겨도 비운 채로 유지된다.
  - 클라우드 모델 생성은 `OPENAI_BASE_URL`·`GOOGLE_GEMINI_BASE_URL`을 가짜 서버로 돌려 시험한다. 두 SDK가 이 변수를 읽는다. Discord 웹훅도 가짜 서버 주소로 돌려 두면 보낸 내용을 확인할 수 있다.
- 브라우저로 확인할 때 `localhost` 쿠키는 포트와 상관없이 개발 서버 세션과 공유된다. 테스트 계정은 `127.0.0.1`처럼 다른 호스트로 로그인한다.
- 테스트로 만든 계정·DB 행·업로드 파일은 끝나면 지운다.
