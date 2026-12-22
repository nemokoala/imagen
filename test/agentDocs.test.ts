import { existsSync, globSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { describe, expect, test } from "vitest";

/**
 * AI 지침 파일은 고장 나도 오류가 나지 않는다. 한도를 넘은 뒷부분은 읽히지 않고, 폴더를 옮기면 그 규칙이
 * 더는 불려 오지 않을 뿐이다. 그래서 여기서 확인한다.
 */
const ROOT = join(__dirname, "..");
// npm run kit:sync가 .agent-kit/rules/의 경로별 규칙으로 만든 폴더. 원본과 같은지는 kit:check가 본다.
const RULES_DIR = ".claude/rules";
// Codex가 지침 파일을 읽는 기본 한도(project_doc_max_bytes)
const CODEX_LIMIT_BYTES = 32 * 1024;

const read = (file: string) =>
  readFileSync(join(ROOT, file), "utf8").replaceAll("\r\n", "\n");

const rules = readdirSync(join(ROOT, RULES_DIR))
  .filter((name) => name.endsWith(".md"))
  .map((name) => `${RULES_DIR}/${name}`);

/** 머리말의 paths 목록. 머리말이 없으면 매 세션 본문이 전부 들어오므로 빈 배열로 돌려 실패하게 한다. */
function rulePaths(file: string): string[] {
  const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(read(file))?.[1] ?? "";
  return [...frontmatter.matchAll(/^ {2}- "(.+)"$/gm)].map(([, path]) => path);
}

const hasMatch = (path: string) =>
  globSync(path, {
    cwd: ROOT,
    exclude: ["node_modules", ".next", "lib/generated"],
  }).length > 0;

/** 문서 안의 상대 경로 링크 중 파일이 없는 것 */
function brokenLinks(file: string): string[] {
  return [...read(file).matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)]
    .map(([, link]) => link)
    .filter((link) => !existsSync(join(ROOT, dirname(file), link)));
}

test("AGENTS.md는 Codex가 읽는 한도를 넘지 않는다", () => {
  // Windows에서는 CRLF로 체크아웃되어 줄마다 1바이트가 늘어난다. 더 큰 쪽으로 잰다.
  const crlf = read("AGENTS.md").replaceAll("\n", "\r\n");
  expect(
    Buffer.byteLength(crlf),
    "세부 설명은 .agent-kit/rules/의 경로별 규칙으로 옮기고 AGENTS.md에는 어기면 안 되는 규칙만 남긴다",
  ).toBeLessThanOrEqual(CODEX_LIMIT_BYTES);
});

test("AGENTS.md의 링크는 모두 있는 파일을 가리킨다", () => {
  expect(brokenLinks("AGENTS.md")).toEqual([]);
});

test("도구별 규칙 폴더에 같은 파일이 있다", () => {
  // kit:check는 만든 파일만 비교해서, 한쪽 폴더에 손으로 더한 파일은 여기서만 걸린다.
  expect(
    readdirSync(join(ROOT, ".agents/rules")),
    "원본을 .agent-kit/rules/에 두고 npm run kit:sync를 실행한다",
  ).toEqual(readdirSync(join(ROOT, RULES_DIR)));
});

describe.each(rules)("%s", (file) => {
  test("paths마다 맞는 파일이 있다", () => {
    const paths = rulePaths(file);
    expect(paths).not.toEqual([]);
    expect(paths.filter((path) => !hasMatch(path))).toEqual([]);
  });

  test("AGENTS.md 목록에 있다(Codex는 이 목록으로만 찾는다)", () => {
    // .claude/rules/에 손으로 더한 파일은 다른 도구가 읽지 못하므로 여기서 걸린다.
    expect(
      read("AGENTS.md"),
      "원본을 .agent-kit/rules/에 두고 npm run kit:sync를 실행한다",
    ).toContain(`](.agents/rules/${basename(file)})`);
  });

  test("링크는 모두 있는 파일을 가리킨다", () => {
    expect(brokenLinks(file)).toEqual([]);
  });
});
