import * as Sentry from "@sentry/nextjs";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { discordService } from "../services/logs/logService";
import { ApiError } from "./AppError";
import { captureUnexpectedError, errorHandler } from "./errorHandler";

vi.mock("@sentry/nextjs", () => ({
  captureException: vi.fn(() => "evt123"),
  // DSN이 설정돼 실제로 보낸 상태
  getClient: vi.fn(() => ({ getDsn: () => ({ host: "ingest.test" }) })),
}));
vi.mock("../services/logs/logService", () => ({
  discordService: { sendError: vi.fn(), sendLog: vi.fn() },
}));

// Prisma가 던지는 오류와 같은 모양. 실제 클래스 대신 코드 값으로 판별하므로 모양만 맞춘다.
const prismaError = (code: string) =>
  Object.assign(new Error(`prisma ${code}`), { code });

const bodyOf = async (response: Response) => response.json();

describe("errorHandler", () => {
  beforeEach(() => {
    vi.clearAllMocks();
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

  // API 라우트는 오류를 모두 잡아 JSON으로 돌려주므로 Next의 onRequestError에 닿지 않는다.
  // 그래서 서버 쪽 실패만 여기서 Sentry로 보낸다.
  describe("Sentry 전송", () => {
    test("알 수 없는 오류는 원래 오류 그대로 보낸다", () => {
      const error = new Error("boom");
      errorHandler(error);

      expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(error);
    });

    test("다른 Prisma 오류도 보낸다", () => {
      errorHandler(prismaError("P2002"));

      expect(Sentry.captureException).toHaveBeenCalledOnce();
    });

    test.each([500, 503])("5xx ApiError(%i)는 보낸다", (status) => {
      errorHandler(new ApiError("서버 쪽 실패", status));

      expect(Sentry.captureException).toHaveBeenCalledOnce();
    });

    test.each([400, 401, 403, 404, 409, 429])(
      "4xx ApiError(%i)는 사용자 쪽 문제라 보내지 않는다",
      (status) => {
        errorHandler(new ApiError("사용자 쪽 문제", status));

        expect(Sentry.captureException).not.toHaveBeenCalled();
      },
    );

    test("트랜잭션 충돌(P2034)은 다시 하면 되는 오류라 보내지 않는다", () => {
      errorHandler(prismaError("P2034"));

      expect(Sentry.captureException).not.toHaveBeenCalled();
    });

    // 요청 밖에서 도는 워커는 로그인 정보가 없어 작업의 사용자·태그를 직접 넘긴다.
    test("captureUnexpectedError는 받은 맥락(사용자·태그)을 함께 넘긴다", () => {
      const error = new ApiError("AI 서비스 연결 실패", 500);
      const context = { user: { id: "7" }, tags: { area: "image-job" } };

      captureUnexpectedError(error, context);

      expect(Sentry.captureException).toHaveBeenCalledExactlyOnceWith(
        error,
        context,
      );
    });

    test("맥락을 넘겨도 4xx는 보내지 않는다", () => {
      captureUnexpectedError(new ApiError("응답 시간 초과", 408), {
        user: { id: "7" },
      });

      expect(Sentry.captureException).not.toHaveBeenCalled();
    });
  });

  // 운영에서는 Discord 에러 채널로 바로 알리고, Sentry로 보낸 오류면 그 이벤트를 여는 링크를 붙인다.
  describe("Discord 알림", () => {
    const sentMessage = () =>
      vi.mocked(discordService.sendError).mock.calls[0]?.[0];

    beforeEach(() => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("SENTRY_ORG", "my-org");
    });
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    test("5xx ApiError는 문구와 Sentry 링크를 보낸다", () => {
      errorHandler(new ApiError("이미지 조회에 실패했습니다.", 500));

      expect(sentMessage()).toContain("이미지 조회에 실패했습니다.");
      expect(sentMessage()).toMatch(/my-org.*evt123/);
    });

    test("알 수 없는 오류도 오류 종류와 Sentry 링크를 보낸다", () => {
      errorHandler(new TypeError("Cannot read properties of undefined"));

      expect(sentMessage()).toContain("TypeError");
      expect(sentMessage()).toMatch(/my-org.*evt123/);
    });

    // 알 수 없는 오류의 메시지는 입력값을 담을 수 있다(JSON 파싱 오류는 본문 앞부분, Prisma 검증 오류는
    // 쿼리 인자). Discord에는 종류만 보내고 자세한 내용은 Sentry 링크에서 본다.
    test("알 수 없는 오류의 원문 메시지는 보내지 않는다", () => {
      errorHandler(new Error('Invalid value: { password: "hunter2" }'));

      expect(sentMessage()).not.toContain("hunter2");
      expect(sentMessage()).toContain("evt123");
    });

    // 원래 오류(cause)의 메시지도 입력값을 담을 수 있다. Sentry에서만 보고 Discord·응답에는 싣지 않는다.
    test("ApiError에 담긴 원래 오류의 메시지는 Discord와 응답에 싣지 않는다", async () => {
      const cause = new Error('Invalid value: { email: "a@b.c" }');
      const response = errorHandler(
        new ApiError("이미지 조회에 실패했습니다.", 500, undefined, { cause }),
      );

      expect(sentMessage()).toContain("이미지 조회에 실패했습니다.");
      expect(sentMessage()).not.toContain("a@b.c");
      expect(JSON.stringify(await bodyOf(response))).not.toContain("a@b.c");
    });

    test("4xx ApiError는 Sentry로 보내지 않았으므로 링크 없이 문구만 보낸다", () => {
      errorHandler(new ApiError("크레딧이 부족합니다.", 400));

      expect(sentMessage()).toContain("크레딧이 부족합니다.");
      expect(sentMessage()).not.toContain("sentry.io");
    });

    test("DSN이 없어 Sentry로 보내지 않았으면 링크를 붙이지 않는다", () => {
      vi.mocked(Sentry.getClient).mockReturnValueOnce(undefined);
      errorHandler(new ApiError("이미지 조회에 실패했습니다.", 500));

      expect(sentMessage()).not.toContain("sentry.io");
    });

    test.each([
      ["401", new ApiError("로그인이 필요합니다.", 401)],
      ["429", new ApiError("로그인 시도가 너무 많습니다.", 429)],
      ["P2034", prismaError("P2034")],
    ])("%s는 알리지 않는다", (_, error) => {
      errorHandler(error);

      expect(discordService.sendError).not.toHaveBeenCalled();
    });

    test("운영이 아니면 알리지 않는다", () => {
      vi.stubEnv("NODE_ENV", "development");
      errorHandler(new Error("boom"));

      expect(discordService.sendError).not.toHaveBeenCalled();
    });
  });
});
