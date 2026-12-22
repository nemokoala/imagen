import { read, tree, json, hash, apply } from "./files.mjs";

const dir = ".agent-kit/";
const common = dir + "common/";
const manifest = common + "MANIFEST.json";
const version = common + "VERSION";
const start = "<!-- agent-kit:start -->";
const end = "<!-- agent-kit:end -->";
const scripts = Object.fromEntries(
  ["update", "sync", "check"].map((cmd) => [
    "kit:" + cmd,
    "node .agent-kit/common/kit.mjs " + cmd,
  ]),
);

function packageFile(text) {
  const pkg = JSON.parse(text ?? "{}");
  if (text === null) pkg.private = true;
  pkg.scripts ??= {};
  if (typeof pkg.scripts !== "object" || Array.isArray(pkg.scripts))
    throw Error("package.json scripts 형식 오류");
  for (const [key, value] of Object.entries(scripts)) {
    if (key in pkg.scripts && pkg.scripts[key] !== value)
      throw Error("기존 명령과 충돌 " + key);
    pkg.scripts[key] = value;
  }
  if (text && JSON.stringify(pkg) === JSON.stringify(JSON.parse(text)))
    return text;
  return JSON.stringify(pkg, null, text?.match(/\n([ \t]+)"/)?.[1] || 2) + "\n";
}

// 머리말이 있으면 paths에 맞는 파일을 다룰 때만 필요한 규칙이고, 없으면 항상 지킬 규칙이다.
// 도구들은 머리말이 틀려도 알리지 않고 늘 읽거나 아예 읽지 않으므로, 두 항목만 받고 나머지는 여기서 막는다.
function parseScope(file, source) {
  // trimStart는 BOM도 뗀다. 남겨 두면 머리말로 보이지 않아 항상 지킬 규칙이 된다.
  const text = source.trimStart();
  if (!/^---[ \t]*\n/.test(text)) return null;
  const fail = (reason) => {
    throw Error("규칙 머리말 오류 " + file + " (" + reason + ")");
  };
  // 따옴표나 주석이 값에 섞이면 어느 파일에도 맞지 않는 경로가 되므로 추측해서 떼지 않는다.
  const scalar = (raw) => {
    const value = raw.trim();
    const quoted = /^(["'])(.*)\1$/.exec(value);
    if (quoted ? quoted[2].includes(quoted[1]) : /^["']|\s#/.test(value))
      fail("값 앞뒤의 따옴표나 주석을 확인하세요: " + value);
    return quoted ? quoted[2] : value;
  };
  const head = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*\n/.exec(text);
  if (!head) fail("닫는 --- 줄이 없습니다");
  let description = "";
  let inPaths = false;
  const paths = [];
  for (const line of head[1].split("\n")) {
    if (/^\s*(#.*)?$/.test(line)) continue;
    const item = /^\s*-\s+(.+)$/.exec(line);
    if (item && inPaths) paths.push(scalar(item[1]));
    else if (/^paths:\s*$/.test(line)) inPaths = true;
    else if (line.startsWith("description:")) {
      inPaths = false;
      description = scalar(line.slice("description:".length));
    } else fail("description 한 줄과 paths 목록만 쓸 수 있습니다: " + line);
  }
  // 설명은 Codex와 Antigravity가 이 규칙을 읽을지 판단하는 유일한 근거다.
  if (!description) fail("description이 필요합니다");
  if (!paths.length) fail("paths가 비어 있습니다");
  for (const path of paths) {
    if (/["']/.test(path)) fail("paths의 따옴표나 주석을 확인하세요: " + path);
    if (!path || path.includes("\\") || /^\.{0,2}\//.test(path))
      fail("paths는 프로젝트 루트 기준이며 /로 구분합니다: " + path);
  }
  // Antigravity는 rules 바로 아래 파일만 읽는다.
  if (file.includes("/")) fail("하위 폴더에 둘 수 없습니다");
  // 첫 줄의 들여쓰기는 목록 구조이므로 남긴다.
  const body = text
    .slice(head[0].length)
    .replace(/^\s*\n/, "")
    .trimEnd();
  if (!body) fail("본문이 비어 있습니다");
  return { description, paths, body };
}

const claudeRule = ({ paths, body }) =>
  "---\npaths:\n" +
  paths.map((path) => "  - " + JSON.stringify(path) + "\n").join("") +
  "---\n\n" +
  body +
  "\n";

// 문서에 있는 trigger: glob은 Antigravity CLI 1.6.0(Windows)에서 파일을 열거나 고쳐도 적용되지 않았다.
// model_decision은 설명을 보고 필요한 때 본문을 열어, 대상 경로를 설명에 함께 적는다.
const antigravityRule = ({ description, paths, body }) =>
  "---\ntrigger: model_decision\ndescription: " +
  JSON.stringify(
    description.replace(/\.$/, "") + ". 대상 파일: " + paths.join(", "),
  ) +
  "\n---\n\n" +
  body +
  "\n";

// Codex에는 경로별 규칙이 없어 이 목록으로만 찾는다.
const scopedIndex = (scoped) =>
  [
    "## 경로별 지침",
    "",
    "해당 작업 전에 읽는다. Claude Code에 자동으로 들어온 지침은 다시 열지 않는다. 고칠 때는 .agent-kit/rules/의 원본을 고친다.",
    "",
    ...[...scoped].map(
      ([file, { description }]) =>
        "- [" +
        file.replace(/\.md$/, "") +
        "](.agents/rules/" +
        file +
        "): " +
        description,
    ),
  ].join("\n");

// 공통본 전체를 보관해야 오프라인에서도 프리셋을 전환할 수 있다.
function compose(root, kit, presets = []) {
  if (!Array.isArray(presets))
    throw Error("config.json의 presets는 배열이어야 합니다");
  const rules = [];
  const scoped = new Map();
  const skills = new Map();
  const owners = new Map();

  function addRule(file, text) {
    const scope = parseScope(file, text);
    if (!scope) return void rules.push(text);
    if (scoped.has(file)) throw Error("규칙 이름 충돌 " + file);
    scoped.set(file, scope);
  }

  function addSkill(file, text, owner) {
    const id = file.split("/")[0];
    if (owners.has(id) && owners.get(id) !== owner)
      throw Error(
        "스킬 이름 충돌 " + id + " (" + owners.get(id) + ", " + owner + ")",
      );
    owners.set(id, owner);
    skills.set(file, text);
  }
  function addLayer(prefix, owner) {
    let found = false;
    for (const [name, text] of kit) {
      if (!name.startsWith(prefix)) continue;
      const file = name.slice(prefix.length);
      if (file.startsWith("rules/") && file.endsWith(".md"))
        addRule(file.slice(6), text);
      else if (file.startsWith("skills/")) addSkill(file.slice(7), text, owner);
      else continue;
      found = true;
    }
    if (!found) throw Error("사용할 수 없는 프리셋 " + owner);
  }

  addLayer("", "공통");
  for (const id of new Set(presets)) {
    if (typeof id !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id))
      throw Error("잘못된 프리셋 이름");
    addLayer("presets/" + id + "/", id);
  }
  for (const [name, text] of tree(root, ".agent-kit/rules")) {
    if (name.endsWith(".md")) addRule(name, text);
  }
  for (const [file, text] of tree(root, ".agent-kit/skills"))
    addSkill(file, text, "프로젝트");

  if (scoped.size) rules.push(scopedIndex(scoped));
  return {
    body: rules.map((text) => text.trim()).join("\n\n"),
    scoped,
    skills,
  };
}

export function sync(
  root,
  {
    source,
    revision,
    incoming,
    init = false,
    check = false,
    presets = [],
  } = {},
) {
  const old = read(root, manifest);
  if (init && (old !== null || read(root, dir + "config.json") !== null))
    throw Error("이미 설치되어 있습니다");
  if (!init && !old) throw Error("설치 기록이 없습니다");
  const prev = old ? JSON.parse(old) : { files: {}, blocks: {} };
  const plan = new Map();
  const files = {};
  const blocks = {};
  const track = (name, body) => {
    const current = read(root, name);
    if (
      current !== null &&
      hash(current) !== prev.files[name] &&
      hash(current) !== hash(body)
    ) {
      throw Error("기존 파일과 충돌 " + name);
    }
    files[name] = hash(body);
    plan.set(name, body);
  };
  function block(name, body) {
    const text = read(root, name) ?? "";
    const i = text.indexOf(start),
      j = text.indexOf(end);
    const part = start + "\n" + body.trim() + "\n" + end;
    if (i < 0 && j < 0) {
      if (name !== "AGENTS.md" && /^@(?:\.\/)?AGENTS\.md\s*$/m.test(text))
        return;
      plan.set(name, text + (text ? "\n\n" : "") + part + "\n");
    } else {
      const tail = j + end.length;
      if (
        i < 0 ||
        j < i ||
        text.lastIndexOf(start) !== i ||
        text.lastIndexOf(end) !== j ||
        hash(text.slice(i, tail)) !== prev.blocks[name]
      )
        throw Error("관리 영역과 충돌 " + name);
      plan.set(name, text.slice(0, i) + part + text.slice(tail));
    }
    blocks[name] = hash(part);
  }

  const config = init
    ? { source, presets }
    : JSON.parse(read(root, dir + "config.json"));
  if (!config?.source)
    throw Error(".agent-kit/config.json의 source가 필요합니다");
  if (init) plan.set(dir + "config.json", json(config));
  const kit = incoming ?? tree(root, ".agent-kit/common");
  if (!incoming) {
    for (const name of Object.keys(prev.files)) {
      if (name.startsWith(common) && read(root, name) === null)
        throw Error("공통 파일 누락 " + name);
    }
  }
  for (const [file, body] of kit) {
    if (file === "MANIFEST.json" || file === "VERSION") continue;
    if (!incoming && !Object.hasOwn(prev.files, common + file))
      throw Error("미등록 공통 파일 " + file);
    // 로컬 동기화에서는 현재 파일이 곧 입력이므로 track만으로 직접 편집을 구분할 수 없다.
    if (!incoming && prev.files[common + file] !== hash(body))
      throw Error(
        "공통 파일과 충돌 " + common + file + " (원본 저장소에서 수정하세요)",
      );
    track(common + file, body);
  }
  track(version, revision ? revision + "\n" : read(root, version));
  const { body, scoped, skills } = compose(root, kit, config.presets);
  if (!body || body.includes(start) || body.includes(end))
    throw Error("규칙 내용을 확인하세요");
  block("AGENTS.md", body);
  for (const doc of ["CLAUDE.md", "GEMINI.md"]) block(doc, "@AGENTS.md");
  if (Buffer.byteLength(plan.get("AGENTS.md")) > 32768) {
    console.warn("경고: AGENTS.md가 Codex 기본 읽기 한도 32KiB를 넘습니다.");
  }

  for (const [file, scope] of scoped) {
    const text = antigravityRule(scope);
    if (Buffer.byteLength(text) > 24000)
      console.warn(
        "경고: " + file + "가 Antigravity 규칙 한도 24,000바이트를 넘습니다.",
      );
    track(".agents/rules/" + file, text);
    track(".claude/rules/" + file, claudeRule(scope));
  }
  for (const [file, text] of skills) {
    const id = file.split("/")[0];
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(id) || !skills.has(id + "/SKILL.md"))
      throw Error("스킬 경로 오류 " + file);
    for (const target of [".agents/skills/", ".claude/skills/"])
      track(target + file, text);
  }
  for (const [name, digest] of Object.entries(prev.files)) {
    if (plan.has(name)) continue;
    if (
      ![
        common,
        ".agents/rules/",
        ".agents/skills/",
        ".claude/rules/",
        ".claude/skills/",
      ].some((prefix) => name.startsWith(prefix))
    )
      throw Error("관리 경로 오류");
    const current = read(root, name);
    if (current !== null && hash(current) !== digest)
      throw Error("삭제 대상에 직접 수정이 있습니다 " + name);
    plan.set(name, null);
  }
  plan.set("package.json", packageFile(read(root, "package.json")));
  plan.set(
    manifest,
    json({
      files: Object.fromEntries(
        Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)),
      ),
      blocks,
    }),
  );
  const count = apply(root, plan, check);
  console.log(
    count ? "동기화 완료 (" + count + "개 파일)" : "agent-kit 동기화 일치",
  );
}
