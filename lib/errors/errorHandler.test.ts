import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "./AppError";
import { errorHandler } from "./errorHandler";

// Prisma가 던지는 오류와 같은 모양. 실제 클래스 대신 코드 값으로 판별하므로 모양만 맞춘다.
const prismaError = (code: string) =>
  Object.assign(new Error(`prisma ${code}`), { code });

const bodyOf = async (response: Response) => response.json();

describe("errorHandler", () => {
  beforeEach(() => {
    // 처리한 오류도 console.error로 남기므로 테스트 출력에서만 숨긴다.
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("ApiError는 상태 코드와 문구·코드를 그대로 돌려준다", async () => {
    const response = errorHandler(
      new ApiError("비밀번호가 일치하지 않습니다.", 400, "INVALID_PASSWORD"),
    );

    expect(response.status).toBe(400);
    expect(await bodyOf(response)).toEqual({
      message: "비밀번호가 일치하지 않습니다.",
      code: "INVALID_PASSWORD",
    });
  });

  test("트랜잭션 충돌·데드락(P2034)은 다시 시도하라는 409로 바꾼다", async () => {
    const response = errorHandler(prismaError("P2034"));

    expect(response.status).toBe(409);
    expect(await bodyOf(response)).toMatchObject({
      code: "TRANSACTION_CONFLICT",
    });
  });

  test.each(["P2002", "P2025"])(
    "다른 Prisma 오류(%s)는 500으로 둔다",
    async (code) => {
      expect(errorHandler(prismaError(code)).status).toBe(500);
    },
  );

  test("알 수 없는 오류는 500으로 둔다", async () => {
    const response = errorHandler(new Error("boom"));

    expect(response.status).toBe(500);
    expect(await bodyOf(response)).toEqual({
      message: "서버 에러가 발생했습니다.",
    });
  });
});
