# 디자인 시스템과 토큰

색은 `styles/tokens.css`의 의미 토큰을 쓴다. 글자·간격·모서리·그림자는 Tailwind 기본 규격을 우선하고 제품 고유의 값만 같은 파일에서 확장한다. ESLint가 AI 수정 직후, 커밋, 배포 세 시점에 임의 값을 검사한다.

## 공통 UI 업데이트

[Nemo UI Storybook](https://nemokoala.github.io/nemo-ui/)에서 해당 서비스와 라이트·다크 모드를 선택한다. 원본은 [nemo-ui](https://github.com/nemokoala/nemo-ui)의 `src/components/ui`와 `src/themes`에 있다. 공통 컴포넌트의 동작과 테마별 스타일은 원본에서 고치고 스토리도 함께 갱신한다.

- `npm run ui:update`로 GitHub main의 한 커밋에서 이 서비스에 필요한 파일만 받는다. 로컬 원본을 시험할 때는 `npm run ui:update -- --from <nemo-ui 경로>`를 실행한다.
- `npm run ui:check`로 네트워크 없이 `nemo-ui.lock.json`과의 일치를 확인한다. 로컬 수정이 있으면 업데이트가 중단된다. 변경 내용을 검토하고 공통 수정은 원본으로 옮긴다.
- `styles/nemo.css`와 `components/ui/appearance.ts`는 해당 서비스의 공통 테마다. 앱의 Tailwind 매핑과 `lib/utils.ts`의 클래스 병합은 서비스에서 관리한다. Radix는 공통 컴포넌트가 `radix-ui` 패키지에서 직접 가져온다.
- 관리 대상 목록은 원본의 `nemo-ui.json`(v2)에 있고, `scripts/nemo-ui.mjs`도 관리 대상이라 앱에서 고치지 않는다. 잠금 파일에 없는 같은 이름의 파일이 있으면 덮어쓰지 않고 멈춘다.
- `styles/nemo.css` 끝의 호환 블록(`--primary`, `--palette-*` 등 옛 이름)은 원본이 관리한다. 앱 코드는 옛 이름을 쓰지 않고 `--sys-*`를 쓴다.
- 업데이트 후 변경 내역, 타입, 린트, 주요 화면의 라이트·다크와 키보드 조작을 확인한다. 관리 파일과 잠금 파일을 함께 반영한다.

ImageGen은 기본 컨트롤 외에 Dialog, Select, Tabs, DataTable 등도 동기화한다. 관리자 설정, 페이지 이동과 목록 오류 복구는 이 저장소의 `e2e/shared-ui.spec.ts`에서 검증한다.

## 공통 컴포넌트 선택

기존 동작과 사용처를 먼저 확인한다. 입력값과 권한, 데이터 조회·저장은 기능 쪽에서 관리한다.

| 목적 | 선택 기준 | 참고 구현 |
|---|---|---|
| 일반 동작 | `Button`의 기존 variant와 size를 우선한다. 사진 위에는 `overlay`를 쓴다. | `components/ui/button.tsx` |
| 모양이 다른 클릭 영역 | `PlainButton`은 기본 type이 button이고 포커스 링을 제공한다. 아이콘만 있으면 이름을 지정한다. | `AttendanceChip`, `PushPromptToast` |
| 버튼 모양의 이동 | `<Button asChild><Link href="…">…</Link></Button>`으로 링크 하나만 렌더링한다. | `UserGeneratedImages` |
| 저장·전송 | `LoadingButton`에 `loading`을 전달한다. 요청 중 비활성화하고 너비와 이름을 유지한다. 폼 전송에는 `type="submit"`을 쓴다. | `ProfileEditDialog`, `WithdrawDialog` |
| 입력 | 한 줄은 `Input`, 여러 줄은 `Textarea`, 파일은 `FileInput`, 단일 선택은 `Select`, 체크와 설정 전환은 `Checkbox`와 `Switch`를 쓴다. | `ProfileEditDialog`, `LlmSettings` |
| 표·정렬 | 기본 표는 `Table`, 정렬·로딩·빈 행이 필요하면 `DataTable`을 사용한다. 주 정렬 열에만 `aria-sort`를 표시한다. | `UserManagement`, `ImageManagement` |
| 관리자 섹션 | 목록에는 `AdminSectionHeader`와 `AdminTableFooter`, 수정·저장·취소가 있는 설정에는 `AdminSettingsHeader`를 사용한다. | `components/admin/AdminSection.tsx` |
| 조회 결과 | 데이터가 없으면 `EmptyState`, 조회가 실패하면 `ErrorState`에 안전하게 재조회할 콜백을 넘긴다. 저장 요청을 자동으로 반복하지 않는다. | `UserCommentList`, `UserImageJobHistory` |
| 프로필 메뉴 항목 추가 | `PROFILE_SECTIONS`에 넣고 아이콘(`PROFILE_SECTION_ICONS`)과 문구(`profile.nav`)를 더한다. lg 이상은 왼쪽 메뉴(`ProfileNav`)로 내용과 함께, 그보다 좁은 본인 프로필은 목록(`ProfileMenuList`)과 내용을 한 화면씩 보여 준다. 남의 프로필은 좁아도 이미지가 먼저 나오게 `ProfileNav`를 내용 위에 둔다. | `components/profile/profileSections.ts` |
| 프로필 목록 끝 | 다음 페이지가 있을 때 `ProfileListFooter`를 렌더링한다. 필터 전환 중에는 이전 결과로 더 불러오지 않는다. | `components/profile/ProfileListFooter.tsx` |

### HTML 사용 기준

- `app`, `components`의 JSX에서 `button`, `input`, `textarea`, `select`, `table`을 직접 작성하면 ESLint가 대체 컴포넌트를 안내한다. 공통 검사기는 [agent-kit의 component-usage.mjs](https://github.com/nemokoala/agent-kit/blob/main/kit/presets/frontend/eslint/component-usage.mjs)에 있다.
- 태그 매핑과 예외는 `eslint-rules/ui.mjs`에서 관리한다. 기본 요소를 구현하는 `plain-button`, `input`, `file-input`, `textarea`, `table`과 달력·사이드바 내부 구현 파일만 제외한다. 이 파일에도 토큰 검사는 적용한다.
- `form`, `label`, 제목, 목록 등 의미가 있는 HTML은 그대로 쓸 수 있다. 멤버 표현식(`motion.button` 등)과 동적으로 결정한 태그는 자동 검사하지 않는다.

## 화면 구현 규격

새 화면에서는 먼저 같은 역할의 공통 컴포넌트를 찾는다. 아래 표는 직접 조합해야 할 때의 기준이다. 괄호의 크기는 루트 글자 크기가 16px일 때의 값이다.

| 역할 | 기본 선택 | 제품 전용 규격 |
|---|---|---|
| 본문·폼 | `text-base`, `text-sm`, `leading-relaxed` | 이미지 설명 `text-body`(15px), 짧은 안내 `text-note`(13px) |
| 작은 표시 | 보조 정보 `text-xs` | 공간이 좁은 단계명 `text-caption`(11px), 숫자 배지 `text-micro`(10px), 사진 라벨 `text-card-label`(10.5px), 달력 `text-calendar`(0.8rem) |
| 제목 | 섹션 `text-xl`·`text-2xl`, `font-bold` | 상세 `text-detail-title`(28px), 홈 `text-hero-sm`·`md`·`lg`(34·40·52px), `leading-hero`(1.15)·`leading-hero-lg`(1.1) |
| 자간 | `tracking-normal`, `tracking-tight` | 토스트 제목 `tracking-toast`, 카드 라벨 `tracking-card`, 제목 위 라벨 `tracking-eyebrow`, 순번 `tracking-index` |
| 간격 | `p-4`, `px-3`, `gap-2`, `space-y-4` 등 1단위 0.25rem. 10px은 `gap-2.5` | 표 안 입력칸만 `-ml-cell-inset`으로 안쪽 여백 3단위와 테두리 1px 보정 |
| 모서리 | `rounded-xs`(2px), `sm`·`md`·`lg`·`xl`(6·8·10·14px), `2xl`(16px), `full` | 비율 아이콘 `rounded-glyph`(3px), 체크박스 `rounded-check`(4px), 공통 모달 `rounded-modal`(20px) |
| 그림자 | 입력·버튼 `shadow-xs`, 카드 `shadow-sm`, 떠 있는 패널 `shadow-md`·`shadow-lg` | 사이드바 외곽선 `shadow-sidebar-outline`·`shadow-sidebar-hover`, 토스트 `shadow-toast`(테마별 `--sys-shadow-toast`) |

- 작은 표시는 일반 본문에 쓰지 않는다. 크기와 간격은 사용자 글자 크기 설정에 따라 확대되도록 rem 기반으로 둔다. 선 굵기와 작은 도형 보정은 픽셀로 둘 수 있다.
- 새로운 역할이 필요하면 `styles/tokens.css`의 `@theme inline`과 이 표, `lib/utils.ts`의 `cn()` 병합 설정을 함께 갱신한다. 예를 들어 `text-caption`을 등록하지 않으면 `text-muted-foreground`와 동시에 쓸 때 크기가 사라진다.
- 기존 19개 UI 파일에서 임의 클래스 45곳(글자 32, 간격 4, 모서리 7, 그림자 2)을 기본 규격과 제품 토큰으로 옮겼다. Sonner의 토스트는 같은 규격을 CSS에서 사용한다.

## 한눈에

| 항목 | 내용 |
|---|---|
| 토큰 구조 | 원시(`--ref-*`) → 의미(`--sys-*`) → 컴포넌트(`--comp-*`)·브랜드, 3단계. NemoDrop·nemo-ui와 같은 이름 규약 |
| 테마 | 라이트·다크 모두 의미 토큰만 다시 가리킨다. 컴포넌트 코드에 색용 `dark:`가 필요 없다 |
| 강제 | 공통 UI 검사(`eslint-rules/ui.mjs`)를 AI 규칙 문서 → 수정 직후 훅 → pre-commit → CI 네 단계에 건다. [강제](#강제-규칙-하나-네-단계) 참고 |
| 결과 | 팔레트·임의 색 클래스 119곳(24개 파일)이 0곳이 됐다. 아래 [수치](#수치) 참고 |
| 회귀 확인 | 기존 의미 토큰 36개를 라이트·다크에서 계산값으로 비교했다(72개 값). 차이는 0이다 |

## 왜 했나

토큰 없이 클래스를 직접 쓰다 보니 같은 뜻의 색이 파일마다 달랐다.

- **성공 표시**: `emerald-500`, `emerald-600`, `green-400`이 섞여 있었다. 알림 아이콘, 생성 요청 배지, 모델 상태 점이 서로 다른 초록이었다.
- **오류·좋아요**: 오류 토스트는 `rose`, 오류 문구는 `red`를 썼다. 좋아요도 `rose`라서 "위험"과 "좋아요"가 같은 색이었다.
- **다크 모드 대응**: 컴포넌트마다 `dark:text-emerald-400`처럼 테마별 값을 따로 적었다. 테마를 바꿀 때 고칠 곳이 흩어져 있었다.
- **옛 시안**: 지금 디자인(징크 뉴트럴 + 바이올렛 한 색)과 다른 보라·파랑 그라데이션 컴포넌트가 남아 있었다. 확인해 보니 8개 파일 모두 어디서도 import하지 않았다.

문서에 규칙만 적으면 새 코드에서 다시 늘어난다. 특히 AI가 코드를 많이 쓰는 프로젝트라 사람이 리뷰로 걸러 내기 어렵다. 그래서 lint 규칙으로 만들고 자동으로 걸리게 했다.

## 구조

```mermaid
flowchart LR
  subgraph nemo["styles/nemo.css (nemo-ui 관리)"]
    R["1. 원시<br/>--ref-violet-600<br/>--ref-ink-16 …"]
    S["2. 의미<br/>:root → 라이트<br/>.dark → 다크<br/>--sys-color-primary …"]
    K["3. 컴포넌트<br/>--comp-control-h-md<br/>--comp-card-gap …"]
    R --> S --> K
  end
  subgraph tokens["styles/tokens.css (제품)"]
    PR["제품 원시·의미<br/>--ref-rose-600<br/>--sys-color-like …"]
    B["브랜드<br/>--sys-color-kakao<br/>--sys-color-google …"]
    T["@theme inline<br/>--color-success: var(--sys-color-success)"]
  end
  S --> T
  PR --> T
  B --> T
  K --> A["components/ui/appearance.ts<br/>h-(--comp-control-h-md) …"]
  T --> U["유틸리티 클래스<br/>bg-success, text-like …"]
  U --> X["컴포넌트"]
  A --> X
  L["ESLint<br/>design-tokens"] -. 팔레트 클래스·원시 토큰 차단 .-> X
```

1. **원시(`--ref-*`)**: 값 자체다.
   - `@theme`에 넣지 않아 `bg-ref-…` 같은 클래스가 생기지 않는다.
   - `bg-(--ref-…)`, `bg-[var(--ref-…)]`처럼 변수를 직접 부르는 길은 남아 있어서 lint가 막는다. agent-kit 공통 규칙이 `--ref-`와 옛 이름 `--palette-`를 함께 막는다.
   - 값은 파일에 고정했다. Tailwind를 올려도 기본 팔레트 값 변화가 화면에 새지 않는다(예: Tailwind 4.1의 `violet-600`은 이 프로젝트의 primary와 채도가 다르다).
   - 다크 표면용 회색은 `ink-16`, `ink-20`처럼 OKLCH 명도(%)로 이름을 붙였다. 이름만 봐도 표면 사이 명암 차이를 알 수 있다.
   - 공통 값(zinc·ink·violet·상태색)은 `styles/nemo.css`, ImageGen에만 있는 값(zinc-150·350·600, ink-24, sky, rose)은 `styles/tokens.css`에 둔다.
2. **의미(`--sys-*`)**: 역할 이름이다. `:root`(라이트)와 `.dark`(다크)에서 같은 이름이 다른 원시 값을 가리킨다. 색은 `--sys-color-*`, 모서리·글자·그림자는 `--sys-radius-*`·`--sys-text-*`·`--sys-shadow-*`다. 제품 전용 역할(`background-plus`, `subtitle`, `info`, `like`, `chart-*`, `sidebar-*`, `shadow-toast`)은 `styles/tokens.css`에 같은 규약으로 둔다.
3. **컴포넌트(`--comp-*`)·브랜드**: Button·Input·Textarea·Card의 높이·여백·모서리·굵기·그림자는 `styles/nemo.css`의 `--comp-*`이고 세 서비스가 같은 이름에 다른 값을 둔다. `appearance.ts`는 `h-(--comp-control-h-md)`처럼 이 변수를 쓴다. 브랜드 색은 소셜 로그인 버튼 두 개다. 카카오(`--sys-color-kakao`, `-foreground`)와 Google(`--sys-color-google`, `-foreground`, `-border`, G 로고 4색 `--sys-color-google-logo-*`). 둘 다 상대 서비스 가이드의 색을 그대로 쓰고 테마와 무관하다. Google 버튼은 가이드의 Light 테마(흰 바탕·회색 테두리)이고, 가이드가 어두운 바탕에도 허용한다.

`@theme inline`은 유틸리티가 `var(--sys-color-success)`를 직접 참조하게 한다. 그래서 같은 클래스가 어느 테마 영역에 있느냐에 따라 다른 값으로 풀린다. 다른 토큰을 참조하는 공통 파생값은 `:root, .dark`에 함께 선언돼 있어 중첩 `.dark` 안에서도 다시 계산된다. 아래 [테마 범위 지정](#테마-범위-지정)이 이 성질을 이용한다.

## 의미 토큰

| 역할 | 토큰(클래스) | 라이트 | 다크 | 쓰는 곳 |
|---|---|---|---|---|
| 페이지 배경 | `background` | zinc-50 | ink-16 | `body` |
| 카드·팝오버 | `card`, `popover` | white | ink-20, ink-22 | 카드, 메뉴, 토스트 |
| 기본 글자 | `foreground` | zinc-900 | zinc-100 | 본문 |
| 약한 글자 | `muted-foreground` | zinc-500 | zinc-400 | 보조 설명, 빈 상태 |
| 포인트 | `primary` | violet-600 | violet-500 | 주요 버튼, 선택 상태, 링크 |
| 포인트(옅게) | `primary-soft` | violet-100 | violet-500 20% | 모델 배지 |
| 위험·실패 | `destructive` | red-600 | red-400 | 삭제, 실패, 오류 문구 |
| 성공·완료 | `success` | emerald-600 | emerald-400 | 완성 배지, 알림, 모델 정상 점 |
| 주의·대기 | `warning` | amber-600 | amber-400 | AI 서버 꺼짐(예약 대기) |
| 안내 | `info` | sky-600 | sky-400 | 안내 토스트 |
| 좋아요 | `like` | rose-600 | rose-400 | 좋아요 버튼·하트 |
| 선·입력 | `border`, `input` | zinc-200 | white 9%, 14% | 테두리, 입력칸 |
| 포커스 | `ring` | violet-400 | violet-500 | 포커스 링 |

- 상태색은 라이트에서 600, 다크에서 400을 쓴다. 흰 배경에서는 진한 색, 어두운 배경에서는 밝은 색이 글자로 읽힌다.
- 상태색 위에 글자를 얹을 때는 `*-foreground`를 쓴다(`bg-success text-success-foreground`).
  - `success`·`warning`·`info`는 다크에서 400 위에 흰 글자가 잘 안 읽혀서 어두운 글자로 값이 바뀐다.
  - `destructive-foreground`는 두 테마 모두 밝은 글자다. 다크의 위험 버튼·배지가 `dark:bg-destructive/60`으로 배경을 어둡게 깔기 때문이다(shadcn 기본 구조).
- `like`는 `destructive`와 따로 뒀다. 좋아요는 위험 신호가 아니다.
- 옅은 배경은 투명도로 만든다(`bg-success/10 border-success/30`). 50~900 단계를 의미 토큰마다 만들지 않는다.

## 사용 규칙

- **색은 역할로 고른다.** "초록"이 아니라 "성공"을 고른다. 맞는 역할이 없으면 `styles/tokens.css`에 원시 → 의미(라이트·다크) → `@theme inline` 순서로 추가하고 이 표에 적는다.
- **다크 모드는 토큰이 맡는다.** 색 때문에 `dark:text-…`를 쓰고 싶어지면 토큰이 빠졌다는 뜻이다.
  - 예외: shadcn 변형이 `dark:`로 정한 값을 덮을 때만 같은 접두사를 붙이고 값은 토큰으로 쓴다.
  - 예: 좋아요 버튼의 `dark:bg-like/15`는 `outline` 변형의 `dark:bg-(--comp-button-outline-bg)`를 덮는다. 공통 UI는 다크 값을 `dark:` 접두사로 한 번 더 적어, 접두사 없는 호출부 `bg-*`가 다크 값까지 덮지 않게 한다.
- **상태 점처럼 색을 받는 컴포넌트는 tone을 받는다.** `MiniDot`은 예전에 `color="red"` 같은 CSS 색 문자열을 받았다. 지금은 `tone="destructive"`만 받는다.

### 테마 범위 지정

테마와 상관없이 늘 어두워야 하는 영역(사진이 돋보여야 하는 작업 영역 등)은 `bg-neutral-900`, `text-white`처럼 색을 고정하지 않고 컨테이너에 `dark` 클래스를 붙인다.

다크 토큰은 `.dark` 선택자에 정의돼 있어서, 이 영역 안에서만 의미 토큰이 다크 값으로 풀린다. 그래서 안쪽 코드는 일반 화면과 같은 `bg-popover`, `text-muted-foreground`, `bg-destructive/15`를 쓴다. 다크 팔레트를 고치면 이 영역도 같이 바뀐다.

`color`는 부모의 계산된 값을 그대로 물려받는다. 그래서 범위를 시작하는 요소에 글자색(`text-popover-foreground`)을 다시 지정해야 한다.

지금은 이 방식을 쓰는 화면이 없다. 처음 도입한 사진 편집기(`/editor`)는 기능째 삭제했다.

### 예외(토큰을 쓰지 않는 곳)

| 대상 | 이유 |
|---|---|
| 사진 위 글자·스크림(`text-white`, `bg-black/45`, 카드 하단 그라데이션) | 사진은 테마와 상관없이 그대로다. 글자와 그림자도 테마를 따라가면 한쪽 테마에서 읽히지 않는다. 그래서 lint도 white/black은 막지 않는다 |
| shadcn 오버레이(`bg-black/50`), 스켈레톤 반짝임 | 위와 같은 이유 |
| 마스크 편집 오버레이(`MaskCanvas`의 `OVERLAY_RGB`) | "칠한 곳"을 원본 위에 표시하는 고정색이다. 캔버스 픽셀과 브러시 커서가 같은 상수를 쓴다 |
| 사용자가 고르는 콘텐츠 색 | 색이 곧 사용자가 정한 내용이라 역할로 바꿀 수 없고, 테마가 바뀌어도 그대로여야 한다 |
| `app/[locale]/layout.tsx`의 `themeColor` | 브라우저 메타 태그라 CSS 변수를 못 쓴다. `--sys-color-background` 값과 맞춰 둔다 |

## 강제: 규칙 하나, 네 단계

검사 원본은 개인 [agent-kit의 frontend 프리셋](https://github.com/nemokoala/agent-kit/blob/main/kit/presets/frontend/eslint/design-tokens.mjs)에 있다. ImageGen의 `eslint-rules/design-tokens.mjs`가 공통본을 불러와 오류 메시지에 이 프로젝트의 토큰 경로를 지정한다.

- 검사 패턴을 바꿀 때는 agent-kit 원본과 테스트를 수정한다. ImageGen에서는 `npm run kit:update`로 반영하고 `npm run kit:check`로 동기화 상태를 확인한다. `.agent-kit/common/`은 직접 수정하지 않는다.
- 수정 직후 훅은 `eslint.config.mjs`를 그대로 읽으므로 ESLint와 같은 `eslint-rules/ui.mjs`의 검사 범위와 규칙을 쓴다. 동기화 검사와 별도로 `npm run lint`와 아래 규칙 테스트를 실행한다.
- 커밋할 때는 설치된 공통 모듈, VERSION, MANIFEST.json도 함께 포함한다. CI에서는 체크아웃한 파일로 검사하므로 개인 저장소 인증이 필요 없다.

| 단계 | 언제 | 무엇을 | 위치 |
|---|---|---|---|
| 1. AI 규칙 문서 | 코드를 쓰기 전 | AI가 처음부터 토큰을 쓰도록 안내한다. Claude·Codex·Gemini CLI·Cursor가 공유한다 | `AGENTS.md` "코드 구조와 관례" |
| 2. 수정 직후 훅 | AI 도구가 파일을 수정한 직후 | 방금 고친 파일을 토큰·컴포넌트 규칙과 nemo-ui 스타일 재정의 규칙으로 검사한다. 위반이 있으면 AI에게 바로 돌려줘 그 자리에서 고치게 한다 | Claude Code `.claude/settings.json`, Codex `.codex/hooks.json`, Antigravity CLI `.agents/hooks.json` → 셋 다 `.agent-kit/common/presets/frontend/hooks/check-ui.mjs` |
| 3. pre-commit | `git commit` | 스테이징한 파일 전체에 ESLint(`--fix`)와 Prettier를 돌린다. 고칠 수 없는 오류(토큰 위반 포함)가 남으면 커밋을 막는다. 사람과 다른 AI 도구도 걸린다 | `.husky/pre-commit` → `lint-staged` |
| 4. CI | PR, `main` 푸시 → 배포 | `npm run lint`를 포함한 검사가 실패하면 배포를 멈춘다. `--no-verify`로 훅을 건너뛴 커밋도 여기서 걸린다 | `.github/actions/check`(`check.yml`·`deploy.yml`이 함께 쓴다) |

- **2단계는 빠르게 돈다.** 전체 ESLint는 타입 정보를 읽느라 파일 하나에도 수 초가 걸린다. 그래서 훅은 UI 규칙만 타입 정보 없이 돌린다. 다른 규칙은 3·4단계가 본다.
- **2단계 도구별 설정.** Codex는 `/hooks`에서 프로젝트 훅을 한 번 신뢰해야 한다. Antigravity CLI는 훅을 `.agents` 폴더에서 실행하므로 명령 경로가 `../`로 시작한다.
- **2단계는 수정을 되돌리지 않는다.** PostToolUse라 파일은 이미 바뀐 상태다. 종료 코드 2로 위반을 알려 Claude가 다음 수정에서 고치게 한다. 검사 자체가 실패하면(파싱 오류 등) 조용히 넘기고 3·4단계에 맡긴다.
- **4단계는 마이그레이션보다 먼저 돈다.** 검사가 마이그레이션 뒤에 실패하면 DB 스키마만 바뀌고 코드는 배포되지 않는다.
- **pre-commit 훅 파일은 LF로 고정한다**(`.gitattributes`). Windows에서 `core.autocrlf=true`로 CRLF가 붙으면 `sh`가 명령 끝의 CR 문자 때문에 실패한다.

### ESLint 규칙

`eslint-rules/design-tokens.mjs`는 기본 `no-restricted-syntax`에 셀렉터를 넘긴다. 새 의존성은 없다. `app/`, `components/` 아래 `.ts`, `.tsx`에 적용된다.

클래스 문자열은 JSX 속성, `cn()`, `cva()`, 상수 모두 문자열 리터럴이나 템플릿 조각이다. 그래서 `Literal`과 `TemplateElement` 두 노드만 검사한다.

| 잡는 것 | 예 |
|---|---|
| 팔레트 색 클래스(변형·투명도 포함) | `bg-red-500`, `hover:bg-red-500/30`, `dark:text-emerald-400`, `ring-offset-neutral-900`, `accent-pink-500` |
| 임의 색 값 | `bg-[#FEE500]`, `text-[rgb(…)]`, `fill-[oklch(…)]` |
| 원시 토큰 직접 참조(`style` 문자열 포함) | `bg-(--ref-violet-600)`, `text-[var(--ref-zinc-500)]`, `style={{ color: "var(--ref-rose-600)" }}`, 옛 이름 `bg-(--palette-…)` |
| 글자 크기·굵기·행간·자간 | `text-[10px]`, `font-[550]`, `text-sm/[18px]`, `leading-[1.1]`, `tracking-[0.08em]` |
| 여백·간격 | `-ml-[13px]`, `px-[7px]`, `gap-x-[10px]`, `space-y-[1rem]` |
| 모서리·그림자 | `rounded-tl-[13px]`, `hover:shadow-[0_1px_3px_black]` |

| 잡지 않는 것 | 이유 |
|---|---|
| `text-white`, `bg-black/50` | 위 예외 |
| `rounded-[inherit]`, `bg-[radial-gradient(…var(--color-border)…)]` | 부모 반경 상속이나 토큰 기반 배경 |
| `top-[1px]`, `w-[13px]`, `ring-[3px]` | 위치·크기·포커스 링은 간격 척도의 검사 대상에서 제외한다 |
| `h-(--comp-control-h-md)`, `rounded-(--comp-control-radius)` | 의미·컴포넌트 변수(`--sys-*`, `--comp-*`)를 부르는 클래스. 공통 UI 규격이다 |
| CSS 파일, 인라인 스타일 수치, 동적으로 조립한 클래스 | 정적 유틸리티 검사 범위 밖이다. 예를 들어 갤러리의 동적 열 간격과 마스크 브러시의 흑백 외곽선은 개별 동작을 확인한다 |

검사 예시와 허용 예외는 `npm test -- eslint-rules lib/utils.test.ts`로 확인한다. 관리자 설정과 프로필 목록은 `npm run test:e2e -- shared-ui.spec.ts`로 확인한다.

일부러 위반을 넣은 파일로 확인했다.
- 오류로 잡힌 것: `hover:bg-red-500/30`, `bg-[#FEE500]`, 삼항 안의 `dark:text-emerald-400`, 템플릿 문자열 안의 `ring-offset-neutral-900`, 원시 토큰 참조 3가지(위 표)
- 통과한 것: 예외 목록의 클래스와 `bg-primary`·`text-success` 같은 의미 토큰

### 각 단계 동작 확인

- **수정 직후 훅**(2026-12-22, Claude Code를 공통 검사기로 바꾼 뒤): 새 Claude Code 세션에서 `<Button className="h-12">`를 쓰게 해 재정의 위반이 돌아오는 것을 확인했다. 검사기를 직접 실행했을 때 `bg-red-500`과 직접 쓴 `<button>`도 막았고, 깨끗한 파일은 통과했다. 소스 파일 하나에 3.5초쯤 걸린다.
- **pre-commit**: 위반 파일을 스테이징하고 훅을 실행했다. 오류로 커밋이 막혔고, 깨끗한 파일은 통과했다. lint-staged가 끝난 뒤 작업 트리는 실행 전과 같았다.
- **CI**: 워크플로 YAML이 파싱되고 단계 순서(의존성 설치 → Lint → 마이그레이션 → 빌드)가 맞는지 확인했다. 로컬 `npm run lint`는 오류 0이다. 실제 GitHub Actions 실행은 다음 푸시 때 처음 돈다.

## 수치

변경 전(HEAD `22e8ca1`)과 후를 같은 정규식으로 셌다.

| | 변경 전 | 변경 후 |
|---|---|---|
| 팔레트·임의 색 클래스 | 119곳 / 24개 파일 | 0 |
| └ 아무도 import하지 않는 옛 컴포넌트 8개(668줄) | 72곳 | 파일 삭제 |
| └ 실제로 쓰는 컴포넌트 16개 | 47곳 | 토큰으로 교체 |
| ESLint 규칙 위반(문자열 단위) | 61건 | 0 |
| 팔레트 색으로 쓴 `dark:` 덮어쓰기(좋아요·생성 요청 배지·Alert) | 8곳 | 0 (좋아요 버튼에 변형을 덮는 토큰 `dark:` 2개를 남김) |
| `globals.css`의 Tailwind 팔레트 변수 참조(토스트) | 4곳 | 0 |

## 회귀 확인

- **토큰 값**: 원시 단계를 끼워 넣은 뒤에도 기존 의미 토큰이 같은 색인지 확인했다.
  - 변경 전 `globals.css`의 `:root` 36개·`.dark` 35개 토큰을 브라우저에서 라이트·다크 계산값으로 읽어 두고, 변경 후 값과 비교했다.
  - 차이는 0이었다. 함께 읽은 Tailwind 테마 변수 중 7개는 사라졌는데, 지운 컴포넌트만 쓰던 변수(`--text-5xl` 등)다.
- **화면**: 변경 후 아래 화면을 확인했다.
  - 라이트·다크 둘 다: 에디터(라이트에서도 어두운 작업 영역 유지, 견본 링·삭제 버튼·슬라이더), 프로필 생성 요청 화면, 이미지 상세 좋아요 버튼, 모델 선택 상태 점, 로그인 카카오 버튼, 상태색 칩
  - 다크만: 관리자 화면, 성공 토스트(아이콘 색이 `--success` 계산값과 같음)
  - 라이트만: 사진 위 좋아요 하트
  - 성공 Alert: 회원가입·이메일 인증 뒤에만 나와서 같은 클래스로 만든 요소를 페이지에 넣어 확인했다.
  - 다크 좋아요 버튼에서 장밋빛 배경이 빠지는 회귀를 찾아 고쳤다(위 `dark:` 예외).
- **확인하지 못한 것**: 오류·주의·안내 토스트, 알림 팝오버 아이콘, 예약 대기(AI 서버 꺼짐) 아이콘, `MiniDot`의 success 외 tone, 마스크 브러시 커서, 실제 성공 Alert 흐름

### 의도적으로 달라진 색

값을 토큰 하나로 모으면서 조금씩 바뀐 곳이다.

- 성공·주의 아이콘: 두 테마 모두 500이던 색이 라이트 600, 다크 400이 됐다. 흰 배경에서 대비가 올라간다.
- 모델 상태 점: `green-400`에서 `success`로 바뀌어 다른 성공 표시와 같은 초록이 됐다.
- 오류 토스트 아이콘: `rose`에서 `destructive`(빨강)로 바뀌었다. 좋아요 색과 구분된다.
- 에디터 메뉴바: 무채색 `neutral-900`에서 다크 `popover`(바이올렛 틴트가 살짝 든 회색)로 바뀌었다. 슬라이더는 분홍에서 `primary`로 바뀌었다.
- 관리자 보조 글자: `gray-500`에서 `muted-foreground`(zinc)로 바뀌었다.
- 사진 위 좋아요 하트: 두 테마 모두 `rose-500`이던 색이 라이트 `rose-600`, 다크 `rose-400`이 됐다.
- 좋아요 버튼 배경: 라이트에서 `rose-500` 10%가 `rose-600` 10%가 됐다. 다크는 15%를 유지했고 색만 `rose-400`으로 바뀌었다.
- 토스트 액션 버튼 글자: 늘 흰색이던 것이 `*-foreground` 토큰을 따른다. 다크의 성공·주의·안내 토스트에서는 어두운 글자가 된다.

## 다음에 할 것

- 토큰 카탈로그 페이지: 토큰을 라이트·다크 견본으로 보여 주는 화면. 운영에 새 라우트가 생기는 일이라 따로 정한다.

## 공통 UI 검사기 관리

- 검사기와 테스트는 Nemo UI의 `scripts/check-ui-overrides.mjs`, `scripts/check-ui-overrides.test.mjs`가 원본이다. 앱별 검사기를 따로 만들거나 관리 파일을 편집하지 않는다. 규칙과 테스트를 원본에서 함께 수정하고 병합한 뒤 `npm run ui:update`로 받는다.
- `npm run ui:check`는 관리 파일 해시와 공통 변수·외형 재정의를 검사한다. 공통 버튼과 필드의 색상, 글꼴, 높이, 내부 여백, 모서리, 그림자는 제공된 옵션으로 정한다. 너비, 정렬, 위치, 바깥 여백은 화면에서 정한다. 제품별 표현을 위해 검사 예외를 추가하지 않는다.
- `npm run test:ui`로 공통 규칙을 검증한다. 편집 훅과 커밋, PR 검사에서 같은 원본을 사용한다. 동적으로 조합한 클래스와 래퍼는 화면 검증과 리뷰에서도 확인한다.
