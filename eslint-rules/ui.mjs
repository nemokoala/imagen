import { createComponentRestrictions } from "../.agent-kit/common/presets/frontend/eslint/component-usage.mjs";
import { designTokenRestrictions } from "./design-tokens.mjs";

const components = createComponentRestrictions({
  button: "Button / PlainButton",
  input: "Input / FileInput / Checkbox / Switch",
  textarea: "Textarea",
  select: "Select",
  table: "Table / DataTable",
});

// 제품 화면에서만 기본 요소를 제한한다. 기본 UI 구현에서도 토큰 검사는 유지한다.
const files = ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"];
/** @type {import("eslint").Linter.Config[]} */
export const uiChecks = [
  {
    files,
    rules: { "no-restricted-syntax": ["error", ...designTokenRestrictions] },
  },
  {
    files,
    ignores: [
      "components/ui/{plain-button,input,file-input,textarea,table}.tsx",
      // 달력의 탐색 버튼과 사이드바의 크기 조절 핸들은 원본 UI 내부 구현이다.
      "components/ui/{calendar,sidebar}.tsx",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...designTokenRestrictions,
        ...components,
      ],
    },
  },
];
