import { describe, expect, test } from "vitest";
import type { CreditTransaction } from "@/types/credit.interfaces";
import {
  creditAmountStyle,
  creditRefundReasonKey,
  creditTransactionImageHref,
  creditTransactionTitleKey,
} from "./transactionView";

const job = (
  overrides: Partial<NonNullable<CreditTransaction["job"]>> = {},
): NonNullable<CreditTransaction["job"]> => ({
  id: 1,
  kind: "GENERATE",
  model: "z-image",
  status: "SUCCEEDED",
  imageId: 42,
  ...overrides,
});

describe("creditTransactionTitleKey", () => {
  test.each([
    ["OPENING_BALANCE", null, "opening"],
    ["SIGNUP_BONUS", null, "signup"],
    ["GENERATION_CHARGE", job(), "generate"],
    ["GENERATION_CHARGE", job({ kind: "EDIT" }), "edit"],
    ["GENERATION_REFUND", job({ status: "FAILED" }), "generateRefund"],
    ["GENERATION_REFUND", job({ kind: "EDIT" }), "editRefund"],
    ["ATTENDANCE_REWARD", null, "attendance"],
    ["ADMIN_ADJUSTMENT", null, "admin"],
    ["WITHDRAWAL_FORFEIT", null, "withdrawal"],
  ] as const)("%s(%o) → %s", (type, jobInfo, expected) => {
    expect(creditTransactionTitleKey({ type, job: jobInfo })).toBe(expected);
  });

  test("작업 정보가 없는 차감은 생성으로 본다", () => {
    expect(
      creditTransactionTitleKey({ type: "GENERATION_CHARGE", job: null }),
    ).toBe("generate");
  });
});

describe("creditRefundReasonKey", () => {
  test.each([
    ["CANCELED", "canceled"],
    ["FAILED", "failed"],
    ["EXPIRED", "expired"],
    ["SUCCEEDED", null],
    ["RUNNING", null],
  ] as const)("환불한 작업이 %s면 %s", (status, expected) => {
    expect(
      creditRefundReasonKey({
        type: "GENERATION_REFUND",
        job: job({ status, imageId: null }),
      }),
    ).toBe(expected);
  });

  test("환불이 아니면 작업이 취소됐어도 이유를 붙이지 않는다", () => {
    expect(
      creditRefundReasonKey({
        type: "GENERATION_CHARGE",
        job: job({ status: "CANCELED" }),
      }),
    ).toBeNull();
  });
});

describe("creditTransactionImageHref", () => {
  test("완성된 이미지가 있는 차감은 이미지 상세로 간다", () => {
    expect(
      creditTransactionImageHref({ type: "GENERATION_CHARGE", job: job() }),
    ).toBe("/image/42");
  });

  test("이미지가 없거나 환불 행이면 링크가 없다", () => {
    expect(
      creditTransactionImageHref({
        type: "GENERATION_CHARGE",
        job: job({ imageId: null }),
      }),
    ).toBeNull();
    expect(
      creditTransactionImageHref({ type: "GENERATION_REFUND", job: job() }),
    ).toBeNull();
    expect(
      creditTransactionImageHref({ type: "ADMIN_ADJUSTMENT", job: null }),
    ).toBeNull();
  });
});

describe("creditAmountStyle", () => {
  test("기존 잔액은 그때 잔액이라 부호도 지급 색도 붙이지 않는다", () => {
    expect(creditAmountStyle({ type: "OPENING_BALANCE", amount: 100 })).toEqual(
      { signed: false, positive: false },
    );
    expect(creditAmountStyle({ type: "OPENING_BALANCE", amount: 0 })).toEqual({
      signed: false,
      positive: false,
    });
  });

  test("들어온 크레딧은 부호와 지급 색을 붙인다", () => {
    expect(
      creditAmountStyle({ type: "ATTENDANCE_REWARD", amount: 50 }),
    ).toEqual({ signed: true, positive: true });
    expect(creditAmountStyle({ type: "SIGNUP_BONUS", amount: 100 })).toEqual({
      signed: true,
      positive: true,
    });
  });

  test("나간 크레딧과 0은 부호만 붙이고 지급 색은 붙이지 않는다", () => {
    expect(
      creditAmountStyle({ type: "GENERATION_CHARGE", amount: -10 }),
    ).toEqual({ signed: true, positive: false });
    expect(creditAmountStyle({ type: "GENERATION_CHARGE", amount: 0 })).toEqual(
      { signed: true, positive: false },
    );
  });
});
