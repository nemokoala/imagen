import { createDesignTokenRestrictions } from "../.agent-kit/common/presets/frontend/eslint/design-tokens.mjs";

const tokenFile = "styles/tokens.css";

// 공통 규칙은 원시 토큰 접두사로 `--palette-`만 막는다. nemo-ui 공통 테마의 원시 토큰은
// `--ref-*`라서, 컴포넌트가 `bg-(--ref-…)`로 의미 토큰(`--sys-*`)을 건너뛰지 못하게 여기서 더 막는다.
const REFERENCE_TOKEN = "--ref-";
const referenceTokenRestrictions = [
  {
    selector: `Literal[value=/${REFERENCE_TOKEN}/]`,
    message: `원시 토큰(--ref-*)은 컴포넌트에서 직접 쓰지 않는다. ${tokenFile}의 의미 토큰을 쓴다.`,
  },
  {
    selector: `TemplateElement[value.raw=/${REFERENCE_TOKEN}/]`,
    message: `원시 토큰(--ref-*)은 컴포넌트에서 직접 쓰지 않는다. ${tokenFile}의 의미 토큰을 쓴다.`,
  },
];

// ESLint와 Claude 훅이 같은 공통 규칙과 프로젝트 안내 경로를 사용한다.
export const designTokenRestrictions = [
  ...createDesignTokenRestrictions({ tokenFile }),
  ...referenceTokenRestrictions,
];
