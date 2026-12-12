import { createDesignTokenRestrictions } from "../.agent-kit/common/presets/frontend/eslint/design-tokens.mjs";

// ESLint와 Claude 훅이 같은 공통 규칙과 프로젝트 안내 경로를 사용한다.
export const designTokenRestrictions = createDesignTokenRestrictions({
  tokenFile: "styles/tokens.css",
});
