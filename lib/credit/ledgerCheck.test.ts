import { describe, expect, test } from "vitest";
import type { CreditLedgerState } from "@/types/credit.interfaces";
import { ledgerIssues, summarizeLedger } from "./ledgerCheck";

/** 기초 잔액 100 → 차감 10 → 환불 10 을 거친 계정 */
const consistent: CreditLedgerState = {
  userId: 1,
  credits: 100,
  started: true,
  rowCount: 3,
  ledgerSum: 100,
  lastBalanceAfter: 100,
  brokenLinks: 0,
};

describe("ledgerIssues", () => {
  test("합계·마지막 잔액·연결이 모두 맞으면 어긋남이 없다", () => {
    expect(ledgerIssues(consistent)).toEqual([]);
  });

  test("원장을 시작하지 않은 계정은 잔액이 얼마든 어긋남이 아니다", () => {
    expect(
      ledgerIssues({
        ...consistent,
        credits: 500,
        started: false,
        rowCount: 0,
        ledgerSum: 0,
        lastBalanceAfter: null,
      }),
    ).toEqual([]);
  });

  test("시작 표시 없이 행이 있으면 ROWS_WITHOUT_START다", () => {
    expect(ledgerIssues({ ...consistent, started: false })).toEqual([
      "ROWS_WITHOUT_START",
    ]);
  });

  test("시작 표시가 있는데 행이 없으면 STARTED_WITHOUT_ROWS다", () => {
    expect(
      ledgerIssues({
        ...consistent,
        rowCount: 0,
        ledgerSum: 0,
        lastBalanceAfter: null,
      }),
    ).toEqual(["STARTED_WITHOUT_ROWS"]);
  });

  test("원장 밖에서 잔액이 바뀌면 합계와 마지막 잔액이 함께 어긋난다", () => {
    expect(ledgerIssues({ ...consistent, credits: 130 })).toEqual([
      "SUM_MISMATCH",
      "LAST_BALANCE_MISMATCH",
    ]);
  });

  test("행 사이 연결만 끊겨도 찾는다", () => {
    expect(ledgerIssues({ ...consistent, brokenLinks: 1 })).toEqual([
      "BROKEN_CHAIN",
    ]);
  });

  test("합계만 다르면 SUM_MISMATCH만 낸다", () => {
    expect(ledgerIssues({ ...consistent, ledgerSum: 90 })).toEqual([
      "SUM_MISMATCH",
    ]);
  });

  test("음수 잔액은 원장 시작과 상관없이 찾는다", () => {
    expect(
      ledgerIssues({
        ...consistent,
        credits: -5,
        started: false,
        rowCount: 0,
        ledgerSum: 0,
        lastBalanceAfter: null,
      }),
    ).toEqual(["NEGATIVE_BALANCE"]);
  });
});

describe("summarizeLedger", () => {
  const user = { id: 7, credits: 100, started: true };

  test("행 수·합계·마지막 잔액을 세고, 이어지는 원장은 끊긴 연결이 0이다", () => {
    // 기존 잔액 100 → 차감 10 → 환불 10
    expect(
      summarizeLedger(user, [
        { amount: 100, balanceAfter: 100 },
        { amount: -10, balanceAfter: 90 },
        { amount: 10, balanceAfter: 100 },
      ]),
    ).toEqual({
      userId: 7,
      credits: 100,
      started: true,
      rowCount: 3,
      ledgerSum: 100,
      lastBalanceAfter: 100,
      brokenLinks: 0,
    });
  });

  test("첫 행은 이전 잔액을 0으로 보고 잇는다", () => {
    expect(
      summarizeLedger(user, [{ amount: 100, balanceAfter: 120 }]).brokenLinks,
    ).toBe(1);
  });

  test("가운데 행 잔액만 틀리면 그 행과 다음 행 두 연결이 끊긴다", () => {
    expect(
      summarizeLedger(user, [
        { amount: 100, balanceAfter: 100 },
        { amount: -10, balanceAfter: 91 },
        { amount: 10, balanceAfter: 100 },
      ]),
    ).toMatchObject({ ledgerSum: 100, lastBalanceAfter: 100, brokenLinks: 2 });
  });

  test("행이 없으면 합계 0, 마지막 잔액 없음이다", () => {
    expect(summarizeLedger({ id: 7, credits: 50, started: false }, [])).toEqual(
      {
        userId: 7,
        credits: 50,
        started: false,
        rowCount: 0,
        ledgerSum: 0,
        lastBalanceAfter: null,
        brokenLinks: 0,
      },
    );
  });
});
