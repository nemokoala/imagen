import { createDesignTokenRestrictions } from "../.agent-kit/common/presets/frontend/eslint/design-tokens.mjs";

const tokenFile = "styles/tokens.css";

// ESLint와 Claude 훅이 같은 공통 규칙과 프로젝트 안내 경로를 사용한다.
// 원시 토큰(`--ref-*`, 옛 이름 `--palette-*`) 직접 참조도 공통 규칙이 막는다.
export const designTokenRestrictions = createDesignTokenRestrictions({
  tokenFile,
});
