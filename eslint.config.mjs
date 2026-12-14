import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import nextPlugin from "@next/eslint-plugin-next";
import tsParser from "@typescript-eslint/parser";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import prettier from "eslint-config-prettier/flat";
import { uiChecks } from "./eslint-rules/ui.mjs";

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
  ...uiChecks,
  {
    // 페이지 이동은 언어 접두사(/en)를 붙여 주는 @/i18n/navigation으로 한다.
    // next/link·next/navigation의 것을 쓰면 영어 화면에서 링크를 누를 때 한국어 주소로 떨어진다.
    // 관리자 화면은 한국어만 두므로 뺀다. 공통 UI(components/ui)는 nemo-ui가 관리한다.
    files: [
      "app/[[]locale]/**/*.{ts,tsx}",
      "components/**/*.{ts,tsx}",
      "hooks/**/*.{ts,tsx}",
      "providers/**/*.{ts,tsx}",
    ],
    ignores: [
      "app/[[]locale]/(page)/admin/**",
      "components/admin/**",
      "components/ui/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/link",
              message: "@/i18n/navigation의 Link를 쓴다.",
            },
            {
              name: "next/navigation",
              importNames: [
                "useRouter",
                "usePathname",
                "redirect",
                "permanentRedirect",
              ],
              message:
                "@/i18n/navigation의 useRouter·usePathname·redirect를 쓴다.",
            },
          ],
        },
      ],
    },
  },
  // 포맷팅은 Prettier 가 맡는다. Prettier 와 겹치는 ESLint 스타일 규칙을 끈다(항상 마지막 규칙 묶음).
  prettier,
];
