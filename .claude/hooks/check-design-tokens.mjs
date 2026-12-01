// Claude Code PostToolUse 훅: 방금 수정한 UI 파일에 디자인 토큰 위반이 있으면 바로 알린다.
//
// pre-commit·CI보다 앞단의 피드백이다. 커밋 때가 아니라 수정 직후에 Claude가 고치게 한다.
// 전체 ESLint는 타입 정보를 읽느라 파일 하나에도 수 초가 걸려서, 여기서는 토큰 규칙만
// 타입 정보 없이 돌린다. 규칙 정의는 eslint.config.mjs와 같은 eslint-rules/design-tokens.mjs다.
//
// 종료 코드 2 + stderr: Claude에게 위반 내용을 돌려준다(수정은 이미 반영된 상태).
// 그 밖의 오류(파싱 실패 등)는 조용히 넘긴다. 본 검사는 pre-commit과 CI가 한다.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { pathToFileURL } from "node:url";

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const filePath = input?.tool_input?.file_path;
if (!filePath) process.exit(0);

const rel = path
  .relative(projectDir, path.resolve(projectDir, filePath))
  .split(path.sep)
  .join("/");
if (!/^(app|components)\/.+\.tsx?$/.test(rel)) process.exit(0);

try {
  // 훅은 프로젝트 밖 경로에서 실행될 수 있어 패키지를 프로젝트 기준으로 찾는다.
  const requireFromProject = createRequire(
    path.join(projectDir, "package.json"),
  );
  const load = (name) =>
    import(pathToFileURL(requireFromProject.resolve(name)).href);
  const { ESLint } = await load("eslint");
  const tsParser = (await load("@typescript-eslint/parser")).default;
  const { designTokenRestrictions } = await import(
    pathToFileURL(path.join(projectDir, "eslint-rules/design-tokens.mjs")).href
  );

  const eslint = new ESLint({
    cwd: projectDir,
    overrideConfigFile: true,
    overrideConfig: [
      {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
          parser: tsParser,
          parserOptions: { ecmaFeatures: { jsx: true } },
        },
        rules: {
          "no-restricted-syntax": ["error", ...designTokenRestrictions],
        },
      },
    ],
  });

  const [result] = await eslint.lintText(
    readFileSync(path.join(projectDir, rel), "utf8"),
    { filePath: rel },
  );
  const violations = (result?.messages ?? []).filter(
    (m) => m.ruleId === "no-restricted-syntax",
  );
  if (violations.length === 0) process.exit(0);

  const lines = violations.map(
    (m) => `  ${rel}:${m.line}:${m.column} ${m.message}`,
  );
  process.stderr.write(
    `디자인 토큰 규칙 위반 ${violations.length}건. 의미 토큰으로 고쳐라(docs/design-system.md).\n${lines.join("\n")}\n`,
  );
  process.exit(2);
} catch {
  process.exit(0);
}
