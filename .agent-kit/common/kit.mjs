import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { read, tree } from "./files.mjs";
import { sync } from "./sync.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const [cmd, ...args] = process.argv.slice(2);
const notify = cmd === "notify";
// 대화 시작 훅이 대화를 붙잡지 않도록 gh와 git 호출이 3초를 나눠 쓴다. timeout 0은 무제한이라 1로 막는다.
const deadline = Date.now() + 3000;
const limits = () =>
  notify
    ? {
        timeout: Math.max(1, deadline - Date.now()),
        stdio: ["ignore", "pipe", "ignore"],
      }
    : {};
const git = (cwd, ...argv) =>
  execFileSync("git", argv, {
    cwd,
    stdio: ["ignore", "pipe", "inherit"],
    encoding: "utf8",
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
    ...limits(),
  }).trim();

function runGit(source, ...argv) {
  if (
    /^https:\/\/[^/]+@/i.test(source) ||
    source.startsWith("-") ||
    !(
      path.isAbsolute(source) ||
      /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+$/.test(source) ||
      /^git@github\.com:[\w.-]+\/[\w.-]+$/.test(source)
    )
  )
    throw Error("원본은 GitHub 주소 또는 로컬 절대 경로여야 합니다.");
  // 여러 계정이 함께 등록된 PC에서도 전역 로그인과 Git 설정을 바꾸지 않는다.
  if (/^https:\/\/github\.com\/nemokoala\/agent-kit(?:\.git)?$/.test(source)) {
    let token;
    try {
      token = execFileSync(
        "gh",
        ["auth", "token", "--hostname", "github.com", "--user", "nemokoala"],
        { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], ...limits() },
      ).trim();
    } catch {
      // gh가 없는 환경은 Git의 기본 인증을 사용한다.
    }
    if (token)
      return execFileSync(
        "git",
        [
          "-c",
          "credential.helper=",
          "-c",
          "credential.helper=!gh auth git-credential",
          ...argv,
        ],
        {
          encoding: "utf8",
          stdio: ["ignore", "pipe", "inherit"],
          env: { ...process.env, GH_TOKEN: token, GIT_TERMINAL_PROMPT: "0" },
          ...limits(),
        },
      ).trim();
  }
  return git(process.cwd(), ...argv);
}

const remoteHead = (source) =>
  runGit(source, "ls-remote", "--exit-code", source, "refs/heads/main").split(
    /\s/,
  )[0];

function printNotice(root, antigravity) {
  const { source } = JSON.parse(read(root, ".agent-kit/config.json"));
  const current = read(root, ".agent-kit/common/VERSION").trim();
  // 작업 브랜치만 뒤처졌고 main에는 반영돼 있으면 main을 합칠 때 따라온다.
  let merged;
  try {
    merged = git(root, "show", "origin/main:./.agent-kit/common/VERSION");
  } catch {
    // Git 저장소가 아니거나 origin/main이 없으면 현재 버전만 비교한다.
  }
  const head = remoteHead(source);
  if (head === current || head === merged) return;
  const text =
    "agent-kit 새 버전이 있다(현재 " +
    current.slice(0, 7) +
    ", 최신 " +
    head.slice(0, 7) +
    "). 첫 답변 끝에 이 사실과 npm run kit:update로 받을 수 있다는 점을 한 줄로 알린다. 출력 형식이 정해진 요청이면 생략하고, 사용자가 요청하기 전에는 업데이트하지 않는다.";
  console.log(
    JSON.stringify(
      antigravity
        ? { injectSteps: [{ systemMessage: { systemMessage: text } }] }
        : {
            hookSpecificOutput: {
              hookEventName: "SessionStart",
              additionalContext: text,
            },
          },
    ),
  );
}

async function main() {
  const init = cmd === "init";
  const check = cmd === "check";
  const remote = check && args[0] === "--remote";
  const ref = args[0] === "--ref" && args[1];
  if (!(
    (init &&
      (args.length === 1 || (args.length === 3 && args[1] === "--preset"))) ||
    (check && args.length === Number(remote)) ||
    (cmd === "sync" && !args.length) ||
    (notify &&
      (!args.length || (args.length === 1 && args[0] === "--antigravity"))) ||
    (cmd === "update" && (!args.length || (ref && args.length === 2)))
  )) {
    throw Error(
      "사용법: node kit.mjs init <프로젝트> [--preset frontend] | sync | check [--remote] | notify [--antigravity] | update [--ref <태그 또는 커밋>]",
    );
  }
  const root = fs.realpathSync(init ? args[0] : path.resolve(here, "../.."));
  if (notify) {
    try {
      printNotice(root, args.length > 0);
    } catch {
      // 오프라인처럼 확인하지 못한 경우다. 부가 기능이라 대화 시작에 오류를 띄우지 않는다.
    }
    return;
  }
  if (cmd === "sync" || check) {
    sync(root, { check });
    if (!remote) return;
  }

  const source = init
    ? git(here, "remote", "get-url", "origin")
    : JSON.parse(read(root, ".agent-kit/config.json")).source;
  const current = read(root, ".agent-kit/common/VERSION")?.trim();
  if (remote) {
    const head = remoteHead(source);
    console.log(
      "현재",
      current,
      "main",
      head,
      current === head ? "최신" : "업데이트 가능",
    );
    return;
  }
  if (ref && !/^[\w][\w.-]*$/.test(ref)) throw Error("잘못된 Git 참조");
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "agent-kit-"));
  try {
    const commit = ref && /^[a-f0-9]{40}$/i.test(ref);
    const branch = commit ? [] : ["--depth", "1", "--branch", ref || "main"];
    runGit(
      source,
      "clone",
      "--quiet",
      "--no-local",
      "--no-checkout",
      ...branch,
      "--",
      source,
      temp,
    );
    const revision = git(
      temp,
      "rev-parse",
      "--verify",
      (commit ? ref : "HEAD") + "^{commit}",
    );
    git(
      temp,
      "-c",
      "core.autocrlf=false",
      "checkout",
      "--quiet",
      revision,
      "--",
      "kit",
    );
    const incoming = tree(temp, "kit");
    for (const file of ["kit.mjs", "files.mjs", "sync.mjs", "rules/core.md"]) {
      if (!incoming.has(file)) throw Error("배포 파일 누락 " + file);
    }
    // 새 버전의 규칙과 생성기를 한 번에 적용한다. 신뢰하는 저장소만 원본으로 지정한다.
    const next = await import(
      pathToFileURL(path.join(temp, "kit/sync.mjs")).href
    );
    const presets = init && args.length === 3 ? args[2].split(",") : [];
    // 구버전의 동기화기는 presets 인수를 무시하므로 기본 설치로 끝나지 않게 한다.
    if (
      presets.length &&
      ![...incoming.keys()].some((file) => file.startsWith("presets/"))
    )
      throw Error("원격 main이 아직 프리셋을 지원하지 않습니다.");
    next.sync(root, { source, revision, incoming, init, presets });
    next.sync(root, { check: true });
    console.log(
      "agent-kit",
      current?.slice(0, 8) ?? "설치",
      "→",
      revision.slice(0, 8),
    );
  } finally {
    fs.rmSync(temp, { recursive: true, force: true, maxRetries: 3 });
  }
}

main().catch((error) => {
  console.error("agent-kit:", error.message);
  process.exitCode = 1;
});
