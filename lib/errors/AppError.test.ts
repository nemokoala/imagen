import * as Sentry from "@sentry/nextjs";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  test,
} from "vitest";
import { silentTransport } from "@/test/sentryTransport";
import { ApiError, AppError, DatabaseError, ValidationError } from "./AppError";
import { captureUnexpectedError } from "./errorHandler";

describe("원래 오류(cause)", () => {
  const cause = new Error("Can't reach database server");

  test("ApiError는 넘긴 원래 오류를 cause로 들고 있다", () => {
    const error = new ApiError("이미지 조회에 실패했습니다.", 500, undefined, {
      cause,
    });

    expect(error.cause).toBe(cause);
    expect(error).toMatchObject({
      message: "이미지 조회에 실패했습니다.",
      statusCode: 500,
      name: "ApiError",
    });
  });

  test("코드와 원래 오류를 함께 넘길 수 있다", () => {
    const error = new ApiError("인증 메일 전송에 실패했습니다.", 500, "MAIL", {
      cause,
    });

    expect(error.code).toBe("MAIL");
    expect(error.cause).toBe(cause);
  });

  test.each([
    ["AppError", () => new AppError("실패", 500, undefined, { cause })],
    ["DatabaseError", () => new DatabaseError("실패", undefined, { cause })],
    ["ValidationError", () => new ValidationError("실패", { cause })],
  ])("%s도 원래 오류를 받는다", (_, create) => {
    expect(create().cause).toBe(cause);
  });

  test("원래 오류를 넘기지 않은 기존 호출은 그대로다", () => {
    const error = new ApiError("크레딧이 부족합니다.", 400, "NO_CREDIT");

    expect("cause" in error).toBe(false);
    expect(error).toMatchObject({
      message: "크레딧이 부족합니다.",
      statusCode: 400,
      code: "NO_CREDIT",
    });
    expect(error).toBeInstanceOf(AppError);
  });
});

// 실제 SDK를 켜되 beforeSend에서 이벤트를 모으고 버려 밖으로 보내지 않는다.
describe("Sentry 이벤트", () => {
  const events: Sentry.ErrorEvent[] = [];

  beforeAll(() => {
    Sentry.init({
      dsn: "http://test@127.0.0.1:1/1",
      transport: silentTransport,
      // 서버 설정(sentry.server.config.ts)은 기본 연동을 그대로 쓴다. 기본 연동을 모두 켜면
      // OpenTelemetry 계측까지 올라오므로 여기서는 원인을 붙이는 연동만 켠다. 기본에 들어 있는지는 아래에서 본다.
      defaultIntegrations: false,
      integrations: [Sentry.linkedErrorsIntegration()],
      beforeSend: (event) => {
        events.push(event);
        return null;
      },
    });
  });
  afterAll(async () => {
    await Sentry.close();
  });
  beforeEach(() => {
    events.length = 0;
  });

  const captureAndCollect = async (error: unknown) => {
    captureUnexpectedError(error);
    await new Promise((r) => setTimeout(r, 0));
    return events[0]?.exception?.values?.map((v) => [v.type, v.value]);
  };

  test("원인을 붙이는 LinkedErrors는 서버 SDK 기본 연동에 들어 있다", () => {
    const names = Sentry.getDefaultIntegrations({}).map((i) => i.name);

    expect(names).toContain("LinkedErrors");
  });

  test("원래 오류를 담은 5xx ApiError는 원래 오류까지 두 예외로 간다", async () => {
    const cause = new Error("Can't reach database server");

    const exceptions = await captureAndCollect(
      new ApiError("이미지 조회에 실패했습니다.", 500, undefined, { cause }),
    );

    // 원인이 앞, 던진 ApiError가 마지막이다. 마지막 예외로 같은 오류를 가르는 throttle의 열쇠는 그대로다.
    expect(exceptions).toEqual([
      ["Error", "Can't reach database server"],
      ["ApiError", "이미지 조회에 실패했습니다."],
    ]);
  });

  test("원래 오류가 없으면 ApiError 하나만 간다", async () => {
    const exceptions = await captureAndCollect(
      new ApiError("이미지 조회에 실패했습니다.", 500),
    );

    expect(exceptions).toEqual([["ApiError", "이미지 조회에 실패했습니다."]]);
  });
});
