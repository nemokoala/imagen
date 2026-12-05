import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import nextPlugin from "@next/eslint-plugin-next";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import prettier from "eslint-config-prettier/flat";
import { designTokenRestrictions } from "./eslint-rules/design-tokens.mjs";

export default [
  {
    ignores: [
      "prisma/**/*",
      "lib/generated/**/*",
      "node_modules/**/*",
      ".next/**/*",
      "dist/**/*",
      "build/**/*",
      // Playwright 실행 결과(트레이스·HTML 리포트). flat config는 .gitignore를 따르지 않는다.
      "test-results/**/*",
      "playwright-report/**/*",
    ],
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    plugins: {
      react,
      "react-hooks": reactHooks,
      "@next/next": nextPlugin,
    },
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    settings: {
      react: {
        version: "detect",
      },
    },
    rules: {
      // React rules
      ...Object.fromEntries(
        Object.entries(react.configs.recommended.rules || {}).map(
          ([key, value]) => [
            key.startsWith("react/") ? key : `react/${key}`,
            value,
          ],
        ),
      ),
      // React Hooks rules
      ...reactHooks.configs.recommended.rules,
      // Next.js rules
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs["core-web-vitals"].rules,
      // Overrides
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/preserve-manual-memoization": "off",
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        ecmaFeatures: {
          jsx: true,
        },
        project: "./tsconfig.json",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    // UI 코드는 디자인 토큰만 쓴다. 규칙 정의와 예외 기준은 eslint-rules/design-tokens.mjs
    files: ["app/**/*.{ts,tsx}", "components/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": ["error", ...designTokenRestrictions],
    },
  },
  // 포맷팅은 Prettier 가 맡는다. Prettier 와 겹치는 ESLint 스타일 규칙을 끈다(항상 마지막 규칙 묶음).
  prettier,
];
