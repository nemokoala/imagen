## ImageGen에서 프론트엔드 프리셋 사용

- [Nemo UI Storybook](https://storybook.nemokoala.com)에서 ImageGen의 두 모드와 사용 예시를 확인한다. `nemo-ui.lock.json`에 있는 공통 UI와 테마는 nemo-ui에서 스토리와 함께 수정하고 `npm run ui:update`로 반영한다. `npm run ui:check`로 동기화를 검사한다.
- 화면 구현 전 [공통 컴포넌트 선택 기준](docs/design-system.md)과 유사 화면을 확인한다. 기본 동작은 `Button`, 사진 위는 `variant="overlay"`, 별도 모양은 `PlainButton`, 요청 중에는 `LoadingButton`, 버튼 모양의 링크는 `Button asChild`를 쓴다.
- 화면에 `button`, `input`, `textarea`, `select`, `table`을 직접 작성하지 않는다. 예외는 `eslint-rules/ui.mjs`의 기본 UI 구현 파일에 한정한다. 설정 편집은 `AdminSettingsHeader`, 빈 목록과 조회 실패는 `EmptyState`와 `ErrorState`를 우선 검토한다.
- 글자·여백·간격·모서리·그림자는 Tailwind 기본 규격과 `styles/tokens.css`의 역할 토큰을 쓴다. 임의 값 대신 `text-micro`, `gap-2.5`, `rounded-modal`, `shadow-sm` 등을 사용한다. 새 규격을 추가하면 `cn()`의 병합 설정과 디자인 시스템 표도 맞춘다.
- 관리자 목록은 `components/admin/UserManagement.tsx`의 `AdminSectionHeader`, `DataTable`, `AdminTableFooter` 조합을 참고한다. 이미지 표시와 필터를 바꿀 때는 [갤러리 지침](.agent-kit/references/gallery.md)을 읽는다.
- 검증은 위의 「테스트와 검증」을 우선하고, 프로젝트에 `verify` 스킬이 있으면 해당 절차를 따른다. 컴포넌트 테스트 대신 화면 분기는 순수 함수 단위 테스트로, 핵심 사용자 흐름은 Playwright로 확인한다.
- 수정 직후와 커밋 전에 같은 UI 규칙을 검사한다. Claude Code(`.claude/settings.json`), Codex(`.codex/hooks.json`), Antigravity CLI(`.agents/hooks.json`)의 훅이 위반을 바로 돌려주므로 그 자리에서 고친다. Codex는 `/hooks`에서 프로젝트 훅을 한 번 신뢰해야 한다. Antigravity CLI는 훅을 `.agents` 폴더에서 실행하므로 명령 경로가 `../`로 시작한다. 커밋 전에는 nemo-ui에서 받은 파일이 원본과 같은지도 확인한다(`ui:check`). 걸리면 앱에서 고친 내용을 되돌리고 nemo-ui에서 고쳐 `ui:update`로 받는다.
