import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  utimesSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
  JOB_INPUTS_DIR_NAME,
  deleteEditInputs,
  loadEditInputs,
  parseEditInputs,
  saveEditInputs,
  sweepOrphanEditInputs,
  type EditUploads,
} from "./jobInputs";
import { GenerationFailedError } from "./localServer";

let uploadRoot: string;
const inputsRoot = () => join(uploadRoot, JOB_INPUTS_DIR_NAME);

beforeEach(() => {
  uploadRoot = mkdtempSync(join(tmpdir(), "imagegen-job-inputs-"));
  vi.stubEnv("UPLOAD_PATH", uploadRoot);
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(uploadRoot, { recursive: true, force: true });
});

const uploads: EditUploads = {
  source: { data: Buffer.from("source"), mimeType: "image/png" },
  references: [
    { data: Buffer.from("ref-1"), mimeType: "image/jpeg" },
    { data: Buffer.from("ref-2"), mimeType: "image/webp" },
  ],
  mask: { data: Buffer.from("mask"), mimeType: "image/png" },
};

describe("저장과 읽기", () => {
  test("저장한 입력을 그대로 다시 읽는다", async () => {
    const stored = await saveEditInputs(uploads);

    expect(stored.source.file).toBe("source.png");
    expect(stored.references.map((item) => item.file)).toEqual([
      "reference-1.jpg",
      "reference-2.webp",
    ]);
    // DB(JSON)를 거쳐도 같은 값으로 읽힌다.
    const parsed = parseEditInputs(JSON.parse(JSON.stringify(stored)));
    expect(parsed).toEqual(stored);

    const loaded = await loadEditInputs(parsed!);
    expect(loaded.source.data.toString()).toBe("source");
    expect(loaded.references.map((item) => item.data.toString())).toEqual([
      "ref-1",
      "ref-2",
    ]);
    expect(loaded.mask?.data.toString()).toBe("mask");
  });

  test("파일이 없으면 다시 시도하지 않도록 생성 실패로 본다", async () => {
    const stored = await saveEditInputs(uploads);
    rmSync(join(inputsRoot(), stored.dir, "source.png"));

    await expect(loadEditInputs(stored)).rejects.toBeInstanceOf(
      GenerationFailedError,
    );
  });

  test("지우면 폴더째 사라지고, 모양이 다른 값은 무시한다", async () => {
    const stored = await saveEditInputs(uploads);

    await deleteEditInputs(stored);
    await deleteEditInputs(null);
    await deleteEditInputs({ dir: "../.." });

    expect(existsSync(join(inputsRoot(), stored.dir))).toBe(false);
    expect(existsSync(uploadRoot)).toBe(true);
  });
});

describe("parseEditInputs", () => {
  const valid = {
    dir: randomUUID(),
    source: { file: "source.png", mimeType: "image/png" },
    references: [],
  };

  test("마스크 없는 입력도 받는다", () => {
    expect(parseEditInputs(valid)).toEqual(valid);
  });

  // DB 값으로 경로를 만들기 때문에 우리가 만든 이름 모양이 아니면 받지 않는다.
  test.each([
    ["경로를 벗어나는 폴더", { ...valid, dir: "../../etc" }],
    ["UUID가 아닌 폴더", { ...valid, dir: "job-1" }],
    [
      "경로를 벗어나는 파일",
      { ...valid, source: { file: "../secret.png", mimeType: "image/png" } },
    ],
    [
      "허용하지 않는 형식",
      { ...valid, source: { file: "source.gif", mimeType: "image/gif" } },
    ],
    ["배열이 아닌 참고 이미지", { ...valid, references: "x" }],
    ["잘못된 참고 이미지", { ...valid, references: [{ file: "a" }] }],
    ["잘못된 마스크", { ...valid, mask: { file: "mask.png" } }],
    ["객체가 아님", "inputs"],
    ["null", null],
  ])("%s는 null이다", (_name, value) => {
    expect(parseEditInputs(value)).toBeNull();
  });
});

describe("sweepOrphanEditInputs", () => {
  const makeDir = (name: string, ageMs: number) => {
    const path = join(inputsRoot(), name);
    mkdirSync(path, { recursive: true });
    const time = new Date(Date.now() - ageMs);
    utimesSync(path, time, time);
    return name;
  };
  const HOUR = 60 * 60_000;

  test("진행 중 작업이 쓰지 않는 오래된 UUID 폴더만 지운다", async () => {
    const orphan = makeDir(randomUUID(), 2 * HOUR);
    const active = makeDir(randomUUID(), 2 * HOUR);
    // 접수 직후 아직 DB에 기록되기 전일 수 있다.
    const young = makeDir(randomUUID(), 0);
    // 우리가 만든 이름 모양이 아니면 건드리지 않는다.
    const foreign = makeDir("keep-me", 2 * HOUR);

    const removed = await sweepOrphanEditInputs(new Set([active]), HOUR);

    expect(removed).toBe(1);
    expect(existsSync(join(inputsRoot(), orphan))).toBe(false);
    for (const dir of [active, young, foreign]) {
      expect(existsSync(join(inputsRoot(), dir))).toBe(true);
    }
  });

  test("폴더가 아직 없으면 0이다", async () => {
    expect(await sweepOrphanEditInputs(new Set(), HOUR)).toBe(0);
  });
});
