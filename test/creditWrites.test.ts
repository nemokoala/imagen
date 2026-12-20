import { describe, expect, test } from "vitest";
import { findCreditWrites } from "./creditWrites";

/**
 * 크레딧 소스 검사기(test/creditWrites.ts) 자체의 표본 시험.
 * 걸러야 할 표본은 하나 이상 찾고, 통과해야 할 표본은 하나도 찾지 않아야 한다.
 */

const CATCH: [string, string][] = [
  [
    "data 안의 credits",
    `await prisma.user.update({ where: { id }, data: { credits: { increment: 1 } } });`,
  ],
  [
    "축약 속성",
    `await tx.user.updateMany({ where: { id }, data: { credits } });`,
  ],
  [
    "upsert의 create·update",
    `await prisma.user.upsert({ where: { id }, create: { email, credits: 5 }, update: {} });`,
  ],
  [
    "createMany 배열 요소",
    `await prisma.user.createMany({ data: [{ email, credits: 999 }] });`,
  ],
  [
    "as 단언",
    `await prisma.user.update({ where: { id }, data: { credits: 0 } as Prisma.UserUpdateInput });`,
  ],
  [
    "satisfies와 괄호",
    `await prisma.user.update({ where: { id }, data: ({ credits: 0 } satisfies Prisma.UserUpdateInput) });`,
  ],
  [
    "삼항식",
    `await prisma.user.update({ where: { id }, data: reset ? { credits: 0 } : {} });`,
  ],
  [
    "변수에 담아 넘김",
    `const patch = { credits: 0 };\nawait prisma.user.update({ where: { id }, data: patch });`,
  ],
  [
    "축약 data 변수",
    `const data = { credits: 0 };\nawait tx.user.update({ where: { id }, data });`,
  ],
  [
    "인자 전체를 변수로",
    `const args = { where: { id }, data: { credits: 0 } };\nawait prisma.user.update(args);`,
  ],
  [
    "펼친 객체",
    `const base = { credits: 0 };\nawait prisma.user.update({ where: { id }, data: { ...base, nickname } });`,
  ],
  [
    "관계 쓰기 안의 사용자 갱신",
    `await prisma.imageJob.create({ data: { prompt, user: { update: { credits: { decrement: 1 } } } } });`,
  ],
  [
    "문자열 키",
    `await prisma.user.update({ where: { id }, data: { "credits": 0 } });`,
  ],
  [
    "원시 SQL UPDATE",
    "await prisma.$executeRaw`UPDATE \\`User\\` SET credits = credits + ${amount} WHERE id = ${id}`;",
  ],
  [
    "원시 SQL 별칭",
    "await prisma.$executeRaw`UPDATE \\`User\\` u SET u.credits = 0 WHERE u.id = ${id}`;",
  ],
  [
    "원시 SQL INSERT",
    `await prisma.$executeRawUnsafe("INSERT INTO User (email, credits) VALUES (?, ?)", email, 1);`,
  ],
  [
    "원시 SQL REPLACE",
    `await prisma.$executeRawUnsafe("REPLACE INTO User (id, credits) VALUES (?, ?)", id, 1);`,
  ],
  [
    "원시 SQL 이어 붙이기",
    `await prisma.$executeRawUnsafe("UPDATE User " + "SET credits = 0 WHERE id = ?", id);`,
  ],
];

const PASS: [string, string][] = [
  [
    "where와 다른 칸의 쓰기",
    `await tx.user.updateMany({ where: { id, credits: { gte: cost } }, data: { creditLedgerStartedAt: now } });`,
  ],
  [
    "select",
    `await prisma.user.findUnique({ where: { id }, select: { credits: true } });`,
  ],
  [
    "쓰기의 select",
    `await prisma.user.update({ where: { id }, data: { nickname }, select: { id: true, credits: true } });`,
  ],
  ["orderBy", `await prisma.user.findMany({ orderBy: { credits: "desc" } });`],
  ["번역 값", `toast.success(t("refunded", { credits: job.creditCost }));`],
  [
    "응답 객체",
    `return NextResponse.json({ data: { credits: user.credits } });`,
  ],
  [
    "쓰지 않는 변수",
    `const updateData = { credits: 0 };\nconsole.log(updateData);`,
  ],
  [
    "타입",
    `interface User { credits: number }\ntype Data = { data: { credits: number } };`,
  ],
  [
    "화면 요청",
    `mutation.mutate({ userId, credits: parsed });\nawait FetchUtil.patch(url, { credits, memo });`,
  ],
  [
    "원시 SQL 조회",
    "await prisma.$queryRaw`SELECT credits FROM \\`User\\` WHERE id = ${id} FOR UPDATE`;",
  ],
  [
    "다른 테이블 갱신",
    "await prisma.$executeRaw`UPDATE credit_settings SET dallE3 = 1 WHERE id = 1`;",
  ],
];

describe("findCreditWrites", () => {
  test.each(CATCH)("찾는다: %s", (_, code) => {
    expect(findCreditWrites("sample.ts", code)).not.toEqual([]);
  });

  test.each(PASS)("찾지 않는다: %s", (_, code) => {
    expect(findCreditWrites("sample.ts", code)).toEqual([]);
  });

  test("찾은 줄 번호를 알려 준다", () => {
    const code = `const a = 1;\nawait prisma.user.update({ where: { id }, data: { credits: 0 } });`;
    expect(findCreditWrites("sample.ts", code)).toMatchObject([
      { file: "sample.ts", line: 2 },
    ]);
  });
});
