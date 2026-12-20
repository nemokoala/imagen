import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, test } from "vitest";

/**
 * User.credits를 바꾸는 코드는 creditService.ts 하나뿐이어야 한다. 다른 곳에서 바꾸면 원장 행 없이 잔액만 바뀌어
 * 대사가 어긋난다. 서버 코드(app·lib·scripts)를 훑어 Prisma 쓰기 인자와 원시 SQL에서 credits를 바꾸는 곳을 찾는다.
 *
 * 찾는 것:
 * - Prisma 쓰기 인자(data·create·update·createMany 속성, 이름이 data로 끝나는 변수)인 객체의 credits 속성
 *   (`data: { credits: 0 }`, `data: { credits }`, `update: { credits: { increment } }`)
 * - 원시 SQL의 `UPDATE User SET … credits`, `INSERT INTO User … credits`
 * where·select의 credits와 번역 값({ credits })은 쓰기가 아니라 찾지 않는다.
 */
const ROOT = join(__dirname, "..", "..", "..");
const LEDGER_FILE = "lib/services/credit/creditService.ts";
const WRITE_KEYS = new Set(["data", "create", "update", "createMany"]);
// 백틱과 이스케이프(\\`)는 지운 뒤 맞춰 본다.
const RAW_CREDIT_WRITE = [
  /\bUPDATE\s+User\s+SET\b[\s\S]*\bcredits\b/i,
  /\bINSERT\s+INTO\s+User\b[\s\S]*\bcredits\b/i,
];

type Finding = { file: string; line: number; text: string };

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

const nameOf = (node: ts.Node): string | undefined =>
  ts.isPropertyAssignment(node) || ts.isVariableDeclaration(node)
    ? node.name.getText()
    : undefined;

/** 이 객체가 Prisma 쓰기 인자 자리에 있는지 */
function isWriteArgument(object: ts.ObjectLiteralExpression): boolean {
  const name = nameOf(object.parent);
  if (name === undefined) return false;
  return ts.isPropertyAssignment(object.parent)
    ? WRITE_KEYS.has(name)
    : /data$/i.test(name);
}

function findCreditWrites(file: string, text: string): Finding[] {
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const found: Finding[] = [];
  const report = (node: ts.Node) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    found.push({ file, line: line + 1, text: node.getText().slice(0, 80) });
  };

  const visit = (node: ts.Node) => {
    if (
      (ts.isPropertyAssignment(node) ||
        ts.isShorthandPropertyAssignment(node)) &&
      node.name.getText() === "credits" &&
      ts.isObjectLiteralExpression(node.parent) &&
      isWriteArgument(node.parent)
    ) {
      report(node);
    }
    if (
      (ts.isStringLiteral(node) ||
        ts.isNoSubstitutionTemplateLiteral(node) ||
        ts.isTemplateExpression(node)) &&
      RAW_CREDIT_WRITE.some((pattern) =>
        pattern.test(node.getText().replace(/[\\`]/g, "")),
      )
    ) {
      report(node);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe("findCreditWrites", () => {
  test("Prisma 쓰기 인자와 원시 SQL의 credits 변경을 찾는다", () => {
    const code = `
      await prisma.user.update({ where: { id }, data: { credits: { increment: 1 } } });
      await tx.user.updateMany({ where: { id }, data: { credits } });
      await prisma.user.upsert({ where: { id }, create: { email, credits: 5 }, update: { credits: 6 } });
      const updateData = { credits: 0 };
      await prisma.$executeRaw\`UPDATE \\\`User\\\` SET credits = credits + \${amount} WHERE id = \${id}\`;
      await prisma.$executeRawUnsafe("INSERT INTO User (email, credits) VALUES (?, ?)", email, 1);
    `;
    expect(findCreditWrites("sample.ts", code).map((f) => f.line)).toEqual([
      2, 3, 4, 4, 5, 6, 7,
    ]);
  });

  test("조건·선택·번역 값과 다른 칸의 쓰기는 찾지 않는다", () => {
    const code = `
      await tx.user.updateMany({ where: { id, credits: { gte: cost } }, data: { creditLedgerStartedAt: now } });
      await prisma.user.findUnique({ where: { id }, select: { credits: true } });
      toast.success(t("refunded", { credits: job.creditCost }));
      const summary = { credits: 3 };
      await prisma.$queryRaw\`SELECT credits FROM \\\`User\\\` WHERE id = \${id}\`;
    `;
    expect(findCreditWrites("sample.ts", code)).toEqual([]);
  });
});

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
