import { Linter } from "eslint";
import { expect, test } from "vitest";
import { uiChecks } from "./ui.mjs";

function check(jsx: string, filename = "components/example/Panel.tsx") {
  return new Linter().verify(
    jsx,
    [
      {
        files: ["**/*.tsx"],
        languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
      },
      ...uiChecks,
    ],
    { filename },
  );
}

test.each([
  ["button", "PlainButton"],
  ["input", "FileInput"],
  ["textarea", "Textarea"],
  ["select", "Select"],
  ["table", "DataTable"],
])("%s 대신 사용할 공통 UI를 알려준다", (tag, alternative) => {
  for (const file of ["app/page.tsx", "components/ui/new-panel.tsx"]) {
    const messages = check(`<${tag} />`, file);
    expect(messages).toHaveLength(1);
    expect(messages[0].message).toContain(alternative);
  }
});

test("기본 요소 구현 파일에서도 토큰 규칙은 유지한다", () => {
  const messages = check(
    '<button className="bg-red-500" />',
    "components/ui/plain-button.tsx",
  );
  expect(messages).toHaveLength(1);
  expect(messages[0].message).toContain("팔레트");
  expect(check('<button className="bg-red-500" />')).toHaveLength(2);
});

test("컴포넌트, 문자열 예시와 폼 레이블은 허용한다", () => {
  expect(
    check('<label><Button /><motion.button /><Input />{"<button>"}</label>'),
  ).toEqual([]);
});
