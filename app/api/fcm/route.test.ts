import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { authService } from "@/lib/services/auth/authService";
import { fcmService } from "@/lib/services/notification/fcmService";
import { POST } from "./route";

vi.mock("@/lib/services/notification/fcmService", () => ({
  fcmService: { updateFCMToken: vi.fn() },
}));
vi.mock("@/lib/services/auth/authService", () => ({
  authService: { getUserIdFromCookie: vi.fn() },
}));
vi.mock("next/headers", () => ({ cookies: async () => ({}) }));

const updateToken = vi.mocked(fcmService.updateFCMToken);
const getUserId = vi.mocked(authService.getUserIdFromCookie);

const request = (body: unknown) =>
  new Request("http://127.0.0.1/api/fcm", {
    method: "POST",
    body: JSON.stringify(body),
  });

beforeEach(() => {
  // 처리한 오류도 console.error로 남기므로 테스트 출력에서만 숨긴다.
  vi.spyOn(console, "error").mockImplementation(() => {});
  getUserId.mockResolvedValue(7);
});
afterEach(() => {
  vi.restoreAllMocks();
  updateToken.mockReset();
  getUserId.mockReset();
});

test("저장이 끝난 뒤 성공을 돌려준다", async () => {
  updateToken.mockResolvedValue(undefined);

  const response = await POST(request({ token: "t" }));

  expect(response?.status).toBe(200);
  expect(await response?.json()).toEqual({ success: true });
  expect(updateToken).toHaveBeenCalledWith(7, "t");
});

// 저장을 기다리지 않으면 실패해도 성공으로 응답하고, 오류는 처리되지 않은 거부로 남는다.
test("저장에 실패하면 errorHandler의 JSON 응답을 돌려준다", async () => {
  updateToken.mockRejectedValue(
    new ApiError("토큰 형식이 올바르지 않습니다.", 400),
  );

  const response = await POST(request({ token: "t" }));

  expect(response?.status).toBe(400);
  expect(await response?.json()).toMatchObject({
    message: "토큰 형식이 올바르지 않습니다.",
  });
});

test("로그인하지 않았으면 401이고 저장하지 않는다", async () => {
  getUserId.mockRejectedValue(
    new ApiError("액세스 토큰이 없습니다.", 401, "NO_ACCESS_TOKEN"),
  );

  const response = await POST(request({ token: "t" }));

  expect(response?.status).toBe(401);
  expect(updateToken).not.toHaveBeenCalled();
});
