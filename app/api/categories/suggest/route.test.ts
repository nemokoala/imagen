import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { categoryService } from "@/lib/services/category/categoryService";
import { POST } from "./route";

vi.mock("@/lib/services/category/categoryService", () => ({
  categoryService: { suggestCategoriesFromPrompt: vi.fn() },
}));

const suggest = vi.mocked(categoryService.suggestCategoriesFromPrompt);

const request = () =>
  new NextRequest("http://127.0.0.1/api/categories/suggest", {
    method: "POST",
    body: JSON.stringify({ prompt: "고양이" }),
  });

beforeEach(() => {
  // 처리한 오류도 console.error로 남기므로 테스트 출력에서만 숨긴다.
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  suggest.mockReset();
});

// errorHandler가 만든 응답을 돌려주지 않으면 Next가 "No response is returned"로 JSON이 아닌 500을 준다.
test("추천에 실패하면 errorHandler의 JSON 응답을 돌려준다", async () => {
  suggest.mockRejectedValue(new ApiError("카테고리 추천에 실패했습니다.", 500));

  const response = await POST(request());

  expect(response?.status).toBe(500);
  expect(await response?.json()).toMatchObject({
    message: "카테고리 추천에 실패했습니다.",
  });
});

test("성공하면 추천 카테고리를 돌려준다", async () => {
  suggest.mockResolvedValue(["animal"]);

  const response = await POST(request());

  expect(await response?.json()).toEqual({ success: true, data: ["animal"] });
});
