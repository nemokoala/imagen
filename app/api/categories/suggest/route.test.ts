import { NextRequest } from "next/server";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { authService } from "@/lib/services/auth/authService";
import { categoryService } from "@/lib/services/category/categoryService";
import { POST } from "./route";

vi.mock("@/lib/services/category/categoryService", () => ({
  categoryService: { suggestCategoriesFromPrompt: vi.fn() },
}));
vi.mock("@/lib/services/auth/authService", () => ({
  authService: { getUserIdFromCookie: vi.fn() },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({}) }));

const suggest = vi.mocked(categoryService.suggestCategoriesFromPrompt);
const getUserId = vi.mocked(authService.getUserIdFromCookie);

const USER_ID = 7;

const request = () =>
  new NextRequest("http://127.0.0.1/api/categories/suggest", {
    method: "POST",
    body: JSON.stringify({ prompt: "고양이" }),
  });

beforeEach(() => {
  // 처리한 오류도 console.error로 남기므로 테스트 출력에서만 숨긴다.
  vi.spyOn(console, "error").mockImplementation(() => {});
  getUserId.mockResolvedValue(USER_ID);
});
afterEach(() => {
  vi.restoreAllMocks();
  suggest.mockReset();
  getUserId.mockReset();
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
  expect(suggest).toHaveBeenCalledWith(USER_ID, "고양이");
});

// 요청마다 유료 LLM을 부르므로 로그인한 사용자만 쓴다. 화면(생성 페이지)도 로그인 전용이다.
test("로그인하지 않았으면 401이고 추천하지 않는다", async () => {
  getUserId.mockRejectedValue(
    new ApiError("액세스 토큰이 없습니다.", 401, "NO_ACCESS_TOKEN"),
  );

  const response = await POST(request());

  expect(response?.status).toBe(401);
  expect(suggest).not.toHaveBeenCalled();
});
