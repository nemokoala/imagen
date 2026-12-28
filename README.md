# ImageGen - AI 이미지 생성 서비스

Next.js와 여러 이미지 모델을 사용한 AI 이미지 생성 웹 애플리케이션입니다.

## 주요 기능

- API와 로컬 모델을 사용하여 AI 이미지 생성 (api - Google Imagen, Nano Banana | local - Stable Diffusion XL, Z-Image, Qwen Image 2.1)
- 이미지 편집: 원본·참고 이미지와 지시문으로 편집하고, 브러시로 칠한 영역만 다시 생성 (Qwen Image 2.1)
- 생성 요청: 생성·편집을 요청 단위로 접수하고, 새로고침해도 진행 상황과 결과를 이어서 표시. 프로필에서 요청 기록 확인
- 크레딧 원장: 크레딧이 바뀔 때마다 한 줄씩 기록해 프로필에서 내역을 보고, 관리자는 메모와 함께 조정하며 원장 합계와 잔액을 대사
- 갤러리: 인기 TOP 10, 카테고리·비율 필터, 생성한 이미지 공유
- 갤러리 이미지에서 시작하기: 이미지의 프롬프트·모델·비율·카테고리로 다시 만들거나(이 설정으로 만들기), 그 이미지를 원본으로 바로 편집하기. 생성 결과도 바로 편집
- 좋아요·댓글·답글과 알림 (댓글·답글, 예약한 이미지 완성, 출석 보상)
- 주간 출석 체크로 크레딧 지급
- 프로필 조회 및 수정
- 관리자 대시보드 (유저/이미지 관리, 모델별 크레딧 비용과 클라우드 모델 하루 생성 한도, LLM 모델 설정, 출석 보상 설정)

![메인 화면](docs/images/main.webp)

![갤러리](docs/images/gallery.webp)

![이미지 생성](docs/images/generate.webp)

![이미지 상세](docs/images/detail.webp)

![프로필](docs/images/profile.webp)

![생성 요청 내역](docs/images/jobs.webp)

![작성한 댓글](docs/images/comment.webp)

<img src="docs/images/notification.png" alt="알림" width="392">

![관리자 - 이미지 관리](docs/images/admin1.webp)

![관리자 - 크레딧 비용·클라우드 생성 한도](docs/images/admin2.webp)

## 🏗️ 인프라 아키텍처 및 특징

클라우드 비용 절감과 고성능 AI 모델 서빙을 위해 **Home Lab(On-Premise)** 환경을 구축했습니다.

### Why Self-Hosted?
- **비용 효율성:** 고사양 GPU가 필요한 AI 이미지 생성 모델을 AWS g5 인스턴스 등으로 구동 시 발생하는 막대한 비용을 로컬 데스크톱(RTX 5090기반)을 활용해 절감했습니다.
- **데이터 주권:** 생성된 이미지와 프롬프트 데이터를 로컬 DB(MySQL)에 직접 저장하여 관리합니다.

### Network & Security
- **WSL2 Mirroring Mode:** 윈도우 호스트와 WSL 간의 네트워크 장벽을 없애기 위해 미러링 모드를 적용, 복잡한 포트포워딩 설정 없이 `localhost` 통신 환경을 최적화했습니다.
- **Reverse Proxy (Nginx):** - SSL 인증서 적용 (HTTPS)
  - 내부 포트(3000, 3306 등) 외부 노출 차단
- **Port Forwarding:** 공유기 단에서 80/443 포트만 개방하여 보안 위협을 최소화했습니다.

### CI/CD Pipeline
- **GitHub Actions Self-hosted Runner:** - 외부에서 로컬 서버로의 직접 접속(SSH) 없이, Runner가 GitHub의 Job을 가져오는(Polling) 방식으로 보안을 강화했습니다.
  - `Push` -> `검사` -> `DB 마이그레이션` -> `Build` -> `PM2 Restart` 과정을 자동화했습니다.
  - 빌드가 끝난 결과를 별도 폴더에 준비하고 심볼릭 링크를 바꾼 뒤 재시작해, 중단 시간을 프로세스가 재시작하는 순간으로 줄였습니다.
  - 생성 대기열 워커와 요청 제한기가 프로세스 하나를 전제로 동작하므로 PM2를 단일 프로세스(fork)로 운영합니다.

![인프라 아키텍처 구성도](docs/images/architecture.png)





## 기술 스택

- **Frontend**: Next.js 16, React 19.2, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui
- **Database**: MySQL (Prisma ORM)
- **AI Service**: OpenAI API, Google Imagen API, Stable Diffusion, Ollama
- **Authentication**: JWT, bcryptjs
- **State Management**: TanStack Query, Zustand

### 디자인 토큰

UI 색은 `styles/nemo.css`(공통)와 `styles/tokens.css`(제품)에서 나옵니다. 자세한 내용은 [디자인 시스템 문서](docs/design-system.md)에 있습니다.

- **3단계 토큰**: 원시(`--ref-*`) → 의미(`--sys-color-primary`, `--sys-color-like` …) → 컴포넌트(`--comp-*`)·브랜드(`--sys-color-kakao`). 공통 값은 nemo-ui에서 동기화한 `styles/nemo.css`, 제품 값은 `styles/tokens.css`에 있습니다. 원시 값은 Tailwind 클래스로 노출하지 않고, 변수를 직접 부르는 것도 lint가 막습니다.
- **테마는 토큰이 맡습니다**: 라이트·다크는 의미 토큰이 가리키는 값만 바꿉니다. 늘 어두워야 하는 사진 편집기는 컨테이너에 `dark`를 붙여 그 영역에만 다크 토큰을 적용합니다.
- **규칙 하나를 네 단계에서 강제합니다**: `bg-red-500` 같은 팔레트 클래스, `bg-[#…]` 임의 색, 원시 토큰(`--ref-*`·`--palette-*`) 직접 참조는 ESLint 오류입니다(`eslint-rules/design-tokens.mjs`). 이 규칙을 AI 규칙 문서(`AGENTS.md`), AI 도구(Claude Code·Codex·Antigravity CLI)의 수정 직후 훅, pre-commit 훅(husky + lint-staged), 배포 전 CI lint에 걸어 둡니다.
- **결과**: 팔레트·임의 색 클래스가 119곳에서 0곳이 됐습니다. 72곳은 쓰지 않던 옛 컴포넌트 8개를 지워서, 47곳은 토큰으로 바꿔서 없앴습니다. 기존 의미 토큰 36개를 라이트·다크 계산값으로 리팩터링 전후 비교했고 차이는 없었습니다.

### 생성 요청 (대기열과 새로고침 복원)

이미지 생성·편집은 모델과 상관없이 모두 생성 요청(`ImageJob`)으로 접수하고, 화면은 그 상태를 보고 그립니다. 자세한 내용은 [생성 요청 문서](docs/generation-requests.md)에 있습니다.

- **로컬 모델**(ComfyUI·A1111): 집 AI 서버가 꺼져 있어도 접수해 두고, 켜지면 워커 하나가 순서대로 처리합니다. GPU를 동시에 쓰지 않고, 재시작 뒤에는 ComfyUI `prompt_id`로 결과를 이어 받습니다.
- **클라우드 모델**(Imagen·Nano Banana): 대기열에 세우지 않고 접수 즉시 실행합니다. 끊기면 다시 호출하지 않고(비용 두 번) 실패로 끝내 환불합니다. 클라우드 모델을 모두 합친 하루 생성 한도를 관리자 화면에서 조정하며, 동시 요청에도 한도를 넘지 않도록 접수 트랜잭션에서 설정 행을 잠그고 셉니다.
- **크레딧**: 접수할 때 사용자 행을 잠근 잔액으로 확인하고 같은 잔액을 기준으로 차감해 동시 요청에도 음수가 되지 않고, 실패·취소·만료 때 상태 변경과 같은 트랜잭션에서 한 번만 돌려줍니다. 모든 변동은 크레딧 원장에 남습니다.

### 크레딧 원장

크레딧이 바뀌는 곳(가입, 생성 차감·환불, 출석, 관리자 조정, 탈퇴)을 서비스 하나로 모으고, 바꿀 때마다 같은 트랜잭션에서 원장에 한 줄을 남깁니다. 자세한 내용은 [크레딧 원장 문서](docs/credits.md)에 있습니다.

- **멱등**: 작업 하나에 차감·환불이 한 줄씩만 남도록 DB 유니크 제약으로 막습니다. 출석 보상도 출석 기록당 한 줄입니다.
- **배포 틈을 견디는 기초 잔액**: 마이그레이션에서 잔액을 찍지 않고, 계정마다 처음 바뀔 때 그 직전 잔액을 기초 잔액으로 남깁니다. 마이그레이션과 재시작 사이에 옛 코드가 바꾼 잔액까지 담겨 원장과 잔액이 맞습니다.
- **관리자 조정**: 화면은 목표 잔액을 보내고, 서버가 사용자 행을 잠근 뒤의 잔액과의 차액을 남깁니다. 그사이 차감·환불이 끼어도 기록된 차액이 실제 변동과 같습니다.
- **대사**: 원장 합계·마지막 행 잔액·행 사이 연결이 현재 잔액과 맞는지 사용자별로 확인합니다. 원장 밖에서 잔액을 바꾸면 소스 검사 테스트가 실패합니다.
- **새로고침**: 생성 중에 새로고침하거나 다른 페이지에 다녀와도 진행 상황과 결과를 이어서 보여줍니다.

### 카테고리 추천과 선정성 필터

카테고리 추천 API는 Gemini 결정 모델(`gemini-decision-2`, Decisions API)을 사용합니다. 키는 번역·보정과 같은 `GEMINI_API_KEY`이고, 로컬 개발은 `.env.local`, 배포 서버는 배포 워크플로가 읽는 `~/.env.next`에 설정합니다. 키가 없거나 결정 모델 요청이 실패하면 기존 Gemini/Ollama 추천으로 전환됩니다. 이미지 생성용 프롬프트 변환은 기존 LLM 설정을 계속 사용합니다.

관리자 페이지의 **LLM 모델 설정 → 선정성 프롬프트 필터**를 켜면 NSFW 허용 모델의 이미지 생성과 편집 요청 전에 같은 Gemini 결정 모델이 입력 프롬프트를 검사합니다. 현재 대상은 Qwen Image 2.1만이며, 대상 목록은 `constants/model.constants.ts`의 `NSFW_CAPABLE_MODELS`에서 관리합니다. 다른 모델에서는 필터 설정용 DB 조회와 Gemini 호출을 건너뜁니다. 기본값은 꺼짐이며, 켠 상태에서 결정 모델을 사용할 수 없으면 대상 모델의 생성 요청을 중단합니다. 필터 기준은 `lib/services/image/promptSafetyService.ts`의 `SEXUAL_CONTENT_THRESHOLD`에서 조정할 수 있습니다.

### Qwen Image 2.1 영역 편집

이미지 편집 탭에서 **편집 영역 지정**을 켜면 원본 위에 브러시로 칠한 부분만 새로 생성하고 나머지는 원본 픽셀을 그대로 유지합니다. 브라우저가 칠한 영역을 흑백 PNG 마스크로 만들어 `mask` 필드로 전송하고, 서버는 `lib/services/image/qwen-image-21-mask-edit-workflow.json`을 사용합니다.

참고 이미지는 `constants/model.constants.ts`의 `MAX_REFERENCE_IMAGES`장까지 넣을 수 있고 지시문에서 `<image2>`, `<image3>` 순서로 가리킵니다(`<image1>`은 원본). "2번 이미지", "두 번째 참고 이미지"처럼 말로 써도 편집 지시문 변환 LLM이 해당 표시로 바꿉니다(`lib/services/prompt/imageSlots.ts`). `TextEncodeQwenImage21` 노드는 `image_16`까지 받지만 한 장마다 시퀀스가 길어져 VRAM과 생성 시간이 늘어나므로 기본값을 3으로 제한했습니다. 지시문이 언급하지 않은 참고 이미지는 모델이 무시하기 쉬워 `Use <imageN> as visual references.` 한 줄을 자동으로 덧붙입니다.

편집 지시문은 `llmService.translateEditInstruction`으로 영어 명령문 한 줄로 바꿔서 모델에 넘깁니다. 생성용 `translateText`는 SDXL 키워드 나열을 만들기 때문에 편집 모델에는 쓸 수 없습니다. "지워줘"처럼 무엇으로 채울지 말하지 않은 제거 요청은 `constants/llm.constants.ts`의 `REMOVAL_INSTRUCTION`으로 치환합니다. LLM은 이미지를 볼 수 없어 대체할 내용을 스스로 지어내면 엉뚱한 결과가 나오기 때문입니다. 이 변환은 관리자 스위치 없이 늘 돕니다. 변환에 실패하면 원문이 그대로 전달되며, 이때 한국어 지시문은 결과가 크게 나빠집니다.

이 워크플로는 원본을 약 1MP·32 배수 크기로 맞춘 뒤 VAE로 인코딩한 latent에 노이즈 마스크를 걸어 샘플링하고, 마지막에 `ImageCompositeMasked`로 마스크 밖 영역을 원본으로 되돌립니다. `TextEncodeQwenImage21`의 latent 출력은 빈 latent라 마스크 편집의 기준으로 쓸 수 없으므로 `VAEEncode`를 따로 둔 구조입니다. 경계 번짐은 `GrowMask`/`FeatherMask`의 픽셀 값으로 조정합니다.

## 라이선스

MIT License
