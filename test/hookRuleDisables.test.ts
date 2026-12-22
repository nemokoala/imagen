import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

/**
 * react-hooks 규칙을 끄면 React Compiler가 그 컴포넌트를 통째로 최적화하지 않는다. 화면은 그대로 돌아가서
 * 끈 줄 모르고 지나가기 쉽다. ESLint 주석은 ESLint가 막아 주지 않으므로 소스를 훑어 새로 끈 곳을 찾는다.
 */
const ROOT = join(__dirname, "..");

/**
 * 이 검사가 생기기 전에 끈 곳. 풀면 컴파일러가 최적화를 시작해 동작이 달라질 수 있어 화면을 확인하며 따로 고친다.
 * 고쳤으면 여기서 지운다. 새로 넣지 않는다.
 */
const EXISTING = {
  "components/common/CommonModal.tsx": 2,
  "components/gallery/ImageDetail.tsx": 1,
  "components/gallery/MasonryColumn.tsx": 1,
};

/** react-hooks 규칙을 끄거나, 규칙 이름 없이 전부 끄는 주석의 수 */
function countHookDisables(source: string): number {
  const comments = source.matchAll(
    /eslint-disable(?:-next-line|-line)?(?![\w-])([^\n]*)/g,
  );
  return [...comments].filter(([, rest]) => {
    // `*/` 뒤는 주석 밖(JSX의 `}`나 이어지는 코드)이고, `--` 뒤는 끄는 이유를 적는 자리다.
    const names = rest.split(/\*\/|--/)[0].trim();
    return names === "" || names.includes("react-hooks/");
  }).length;
}

test.each([
  ["// eslint-disable-next-line react-hooks/exhaustive-deps", 1],
  ["/* eslint-disable react-hooks/rules-of-hooks */", 1],
  ["// eslint-disable-line no-console, react-hooks/exhaustive-deps", 1],
  ["/* eslint-disable */", 1],
  ["{/* eslint-disable-next-line */}", 1],
  ["/* eslint-disable */ const a = 1;", 1],
  ["{/* eslint-disable-next-line no-console */} // react-hooks/와 무관", 0],
  ["// eslint-disable-next-line -- react-hooks 때문", 1],
  ["// eslint-disable-next-line @typescript-eslint/no-unused-vars", 0],
  ["// eslint-disable-next-line no-console -- react-hooks/와 무관", 0],
])("%s → %i", (source, expected) => {
  expect(countHookDisables(source)).toBe(expected);
});

test("react-hooks 규칙을 새로 끄지 않는다", () => {
  const files = execFileSync(
    "git",
    ["ls-files", "-co", "--exclude-standard", "-z", "--", "*.ts", "*.tsx"],
    { cwd: ROOT, encoding: "utf8" },
  )
    .split("\0")
    .filter(
      (file) =>
        file &&
        !file.startsWith("lib/generated/") &&
        !/\.test\.tsx?$/.test(file),
    );
  const found = [...new Set(files)].flatMap((file) => {
    let source: string;
    try {
      source = readFileSync(join(ROOT, file), "utf8");
    } catch {
      return []; // 지웠지만 아직 커밋하지 않은 파일
    }
    const count = countHookDisables(source);
    return count > 0 ? [[file, count] as const] : [];
  });
  expect(
    Object.fromEntries(found),
    "규칙을 끄지 말고 useCallback 등으로 의존성을 맞춘다",
  ).toEqual(EXISTING);
});
