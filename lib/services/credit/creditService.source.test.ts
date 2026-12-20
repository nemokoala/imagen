import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, test } from "vitest";
import { findCreditWrites } from "@/test/creditWrites";

/**
 * User.credits를 바꾸는 코드는 creditService.ts 하나뿐이어야 한다. 다른 곳에서 바꾸면 원장 행 없이 잔액만 바뀌어
 * 대사가 어긋난다. 서버 코드(app·lib·scripts)를 훑어 Prisma 쓰기 인자와 원시 SQL에서 credits를 바꾸는 곳을 찾는다.
 * 무엇을 찾고 무엇을 못 찾는지는 검사기(test/creditWrites.ts)와 그 표본 시험(test/creditWrites.test.ts)에 있다.
 */
const ROOT = join(__dirname, "..", "..", "..");
const LEDGER_FILE = "lib/services/credit/creditService.ts";

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return path === join(ROOT, "lib", "generated")
        ? []
        : listSourceFiles(path);
    }
    return /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)
      ? [path]
      : [];
  });
}

test("User.credits는 creditService.ts에서만 바꾼다", () => {
  const files = ["app", "lib", "scripts"].flatMap((dir) =>
    listSourceFiles(join(ROOT, dir)),
  );
  const outside = files.flatMap((path) => {
    const file = relative(ROOT, path).replaceAll("\\", "/");
    if (file === LEDGER_FILE) return [];
    return findCreditWrites(file, readFileSync(path, "utf8"));
  });
  expect(outside).toEqual([]);
});

test("creditService.ts는 실제로 credits를 바꾼다(검사가 비어 있지 않다)", () => {
  const text = readFileSync(join(ROOT, LEDGER_FILE), "utf8");
  expect(findCreditWrites(LEDGER_FILE, text).length).toBeGreaterThan(0);
});
