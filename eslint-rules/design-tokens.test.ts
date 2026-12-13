import { Linter } from "eslint";
import { expect, test } from "vitest";
import { designTokenRestrictions } from "./design-tokens.mjs";

const linter = new Linter();

function violations(code: string) {
  return linter.verify(code, {
    languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
    rules: { "no-restricted-syntax": ["error", ...designTokenRestrictions] },
  });
}

test.each([
  "text-[15px]",
  "sm:text-[0.875rem]",
  "text-[clamp(1rem,2vw,2rem)]",
  "text-sm/[18px]",
  "font-[550]",
  "tracking-[-0.02em]",
  "leading-[1.15]",
  "px-[7px]",
  "-ml-[13px]",
  "md:gap-x-[10px]",
  "space-y-[1rem]",
  "rounded-tl-[13px]",
  "hover:shadow-[0_1px_3px_black]",
  "dark:bg-red-500/50",
  "text-[#fff]",
  "bg-(--palette-red-500)",
  "bg-(--ref-violet-600)",
  "text-[var(--ref-zinc-500)]",
])("직접 지정한 값 %s을 JSX와 템플릿에서 차단한다", (value) => {
  for (const code of [
    `<div className="${value}" />`,
    "cn(`" + value + " ${extra}`)",
  ]) {
    expect(violations(code)).toContainEqual(
      expect.objectContaining({ ruleId: "no-restricted-syntax" }),
    );
  }
});

// 공통 규칙과 앱 규칙이 같은 접두사를 함께 막으면 위반이 두 번 보고된다.
test.each([
  "bg-(--palette-red-500)",
  "bg-(--ref-violet-600)",
  "text-[var(--ref-zinc-500)]",
])("원시 토큰 %s 참조는 한 번만 보고한다", (value) => {
  expect(violations(`<div className="${value}" />`)).toHaveLength(1);
});

test("규격과 위치·크기·상속·사진 오버레이 예외는 허용한다", () => {
  expect(
    violations(`
      cn("text-micro text-muted-foreground tracking-eyebrow leading-tight",
         "rounded-modal shadow-sm hover:shadow-sidebar-hover",
         "p-2.5 -ml-cell-inset gap-3 space-y-4",
         "top-[1px] w-[13px] rounded-[inherit] ring-[3px] bg-black/50",
         "h-(--comp-control-h-md) rounded-(--comp-control-radius) duration-(--sys-motion-fast)");
    `),
  ).toEqual([]);
});
