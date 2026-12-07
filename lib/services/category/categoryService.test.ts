import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { llmService } from "@/lib/services/llmService";
import { categoryService } from "./categoryService";

vi.mock("@/lib/prisma", () => ({
  prisma: { llmSettings: { findUnique: vi.fn() } },
}));
vi.mock("@/lib/services/llmService", () => ({
  llmService: { translateAndClassify: vi.fn() },
}));

const findSettings = vi.mocked(prisma.llmSettings.findUnique);
const classify = vi.mocked(llmService.translateAndClassify);

const suggest = () => categoryService.suggestCategoriesFromPrompt("고양이");

beforeEach(() => {
  // JEV 대신 기존 LLM 경로를 탄다.
  vi.stubEnv("TYPESAFE_API_KEY", "");
  findSettings.mockResolvedValue({ categoryEnabled: true } as never);
});
afterEach(() => {
  vi.unstubAllEnvs();
  findSettings.mockReset();
  classify.mockReset();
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
  classify.mockResolvedValue({ prompt: "cat", categories: ["animal"] });

  await expect(suggest()).resolves.toEqual(["animal"]);
});
