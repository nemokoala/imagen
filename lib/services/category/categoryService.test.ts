import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { llmService } from "@/lib/services/llmService";
import { decisionCategoryService } from "@/lib/services/category/decisionCategoryService";
import { categoryService } from "./categoryService";

vi.mock("@/lib/prisma", () => ({
  prisma: { llmSettings: { findUnique: vi.fn() } },
}));
vi.mock("@/lib/services/llmService", () => ({
  llmService: { translateAndClassify: vi.fn() },
}));
vi.mock("@/lib/services/category/decisionCategoryService", () => ({
  decisionCategoryService: { suggestCategories: vi.fn() },
}));

// 앱 전체가 쓰는 제한기를 시계를 움직일 수 있는 것으로 바꾼다. 1시간 창을 시험하려면 시간을 넘겨야 한다.
const clock = vi.hoisted(() => ({ now: 1_000_000 }));
vi.mock("@/lib/rateLimit/rateLimiter", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/rateLimit/rateLimiter")>();
  return {
    ...actual,
    rateLimiter: actual.createRateLimiter(() => clock.now),
  };
});

const findSettings = vi.mocked(prisma.llmSettings.findUnique);
const classify = vi.mocked(llmService.translateAndClassify);
const decisionSuggest = vi.mocked(decisionCategoryService.suggestCategories);

// 제한기는 모듈 하나를 함께 쓰므로 테스트마다 다른 사용자로 부른다.
let lastUserId = 0;
const freshUserId = () => (lastUserId += 1);

const suggest = (userId = freshUserId(), prompt: unknown = "고양이") =>
  categoryService.suggestCategoriesFromPrompt(userId, prompt);

const MINUTE = 60_000;

beforeEach(() => {
  // 결정 모델 대신 기존 LLM 경로를 탄다.
  vi.stubEnv("GEMINI_API_KEY", "");
  findSettings.mockResolvedValue({ categoryEnabled: true } as never);
  classify.mockResolvedValue({ prompt: "cat", categories: ["animal"] });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  findSettings.mockReset();
  classify.mockReset();
  decisionSuggest.mockReset();
});

// 5xx는 Sentry로 간다. 400으로 바꾸면 AI 서버 장애·버그가 Sentry에 남지 않는다.
describe("추천 실패", () => {
  test("AI 서버 연결 실패(5xx)는 500으로 던지고 원래 오류를 cause로 담는다", async () => {
    const aiError = new ApiError(
      "AI 배포 서버 연결 중 오류가 발생했습니다.",
      500,
    );
    classify.mockRejectedValue(aiError);

    const error = await suggest().catch((e) => e);

    expect(error).toMatchObject({
      name: "ApiError",
      message: "카테고리 추천에 실패했습니다.",
      statusCode: 500,
    });
    expect(error.cause).toBe(aiError);
  });

  // 원래 오류의 메시지는 입력값을 담을 수 있다(Prisma 검증 오류는 쿼리 인자를 찍는다).
  // 응답과 Discord로 나가는 문구에 붙이지 않고 cause로만 담는다.
  test("설정 조회 실패 같은 알 수 없는 오류도 500이고 원래 메시지를 문구에 싣지 않는다", async () => {
    const dbError = new Error('Invalid value: { prompt: "비밀 프롬프트" }');
    findSettings.mockRejectedValue(dbError);

    const error = await suggest().catch((e) => e);

    expect(error).toMatchObject({
      message: "카테고리 추천에 실패했습니다.",
      statusCode: 500,
    });
    expect(error.cause).toBe(dbError);
  });

  test("시간 초과·요청 한도 같은 4xx는 지금처럼 400으로 알린다", async () => {
    classify.mockRejectedValue(
      new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408),
    );

    const error = await suggest().catch((e) => e);

    expect(error.statusCode).toBe(400);
    expect(error.message).toContain("카테고리 추천에 실패했습니다.");
    expect(error.message).toContain("응답 시간이 초과되었습니다.");
  });
});

test("성공하면 추천 카테고리를 돌려준다", async () => {
  await expect(suggest()).resolves.toEqual(["animal"]);
});

describe("프롬프트 검증", () => {
  test.each([
    ["null", null],
    ["빈 문자열", ""],
    ["숫자", 1234],
    ["객체", { text: "고양이" }],
  ])("프롬프트가 %s이면 400이고 LLM을 부르지 않는다", async (_, prompt) => {
    const error = await suggest(freshUserId(), prompt).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error.statusCode).toBe(400);
    expect(classify).not.toHaveBeenCalled();
  });
});

describe("사용자별 횟수 제한", () => {
  test("1분에 20번까지 추천하고 21번째는 429이며 LLM을 부르지 않는다", async () => {
    const userId = freshUserId();
    for (let i = 0; i < 20; i++) {
      await expect(suggest(userId)).resolves.toEqual(["animal"]);
    }
    classify.mockClear();

    const error = await suggest(userId).catch((e) => e);

    // try 안에서 던지면 4xx가 400 "카테고리 추천에 실패했습니다."로 바뀐다. 429 그대로 나가야 한다.
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 429 });
    expect(classify).not.toHaveBeenCalled();
  });

  test("1분이 지나면 다시 추천한다", async () => {
    const userId = freshUserId();
    for (let i = 0; i < 20; i++) await suggest(userId);

    clock.now += MINUTE + 1;

    await expect(suggest(userId)).resolves.toEqual(["animal"]);
  });

  test("1시간에 200번을 넘으면 1분 한도 안이어도 429다", async () => {
    const userId = freshUserId();
    for (let round = 0; round < 10; round++) {
      for (let i = 0; i < 20; i++) {
        await expect(suggest(userId)).resolves.toEqual(["animal"]);
      }
      clock.now += MINUTE + 1;
    }

    const error = await suggest(userId).catch((e) => e);

    expect(error).toMatchObject({ statusCode: 429 });
  });

  test("다른 사용자는 막히지 않는다", async () => {
    const userId = freshUserId();
    for (let i = 0; i < 20; i++) await suggest(userId);
    await expect(suggest(userId)).rejects.toMatchObject({ statusCode: 429 });

    await expect(suggest(freshUserId())).resolves.toEqual(["animal"]);
  });
});

describe("프롬프트 길이", () => {
  test("1000자보다 긴 프롬프트도 막지 않고 앞 1000자만 LLM에 보낸다", async () => {
    const prompt = "가".repeat(1000) + "나".repeat(500);

    await expect(suggest(freshUserId(), prompt)).resolves.toEqual(["animal"]);

    expect(classify).toHaveBeenCalledWith("가".repeat(1000));
  });

  test("1000자 이하 프롬프트는 그대로 보낸다", async () => {
    const prompt = "고양이 ".repeat(250);

    await suggest(freshUserId(), prompt);

    expect(classify).toHaveBeenCalledWith(prompt);
  });

  test("자르는 자리에 이모지가 걸려도 반쪽 문자를 보내지 않는다", async () => {
    const prompt = "a".repeat(999) + "😀" + "b";

    await suggest(freshUserId(), prompt);

    expect(classify).toHaveBeenCalledWith("a".repeat(999) + "😀");
  });

  test("결정 모델로 추천할 때도 앞 1000자만 보낸다", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    decisionSuggest.mockResolvedValue(["animal"]);
    const prompt = "x".repeat(3000);

    await expect(suggest(freshUserId(), prompt)).resolves.toEqual(["animal"]);

    expect(decisionSuggest).toHaveBeenCalledWith("x".repeat(1000));
    expect(classify).not.toHaveBeenCalled();
  });
});

describe("결정 모델", () => {
  test("키가 있으면 결정 모델로 추천하고 기존 LLM을 부르지 않는다", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    decisionSuggest.mockResolvedValue(["landscape"]);

    await expect(suggest()).resolves.toEqual(["landscape"]);

    expect(classify).not.toHaveBeenCalled();
  });

  test("결정 모델이 실패하면 기존 LLM으로 추천한다", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    vi.spyOn(console, "error").mockImplementation(() => {});
    decisionSuggest.mockRejectedValue(new Error("Decisions API 요청 실패"));

    await expect(suggest()).resolves.toEqual(["animal"]);

    expect(classify).toHaveBeenCalledWith("고양이");
  });

  test("추천이 꺼져 있으면 결정 모델도 부르지 않는다", async () => {
    vi.stubEnv("GEMINI_API_KEY", "test-key");
    findSettings.mockResolvedValue({ categoryEnabled: false } as never);

    await expect(suggest()).resolves.toEqual([]);

    expect(decisionSuggest).not.toHaveBeenCalled();
  });
});
