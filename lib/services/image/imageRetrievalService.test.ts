import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { imageRetrievalService } from "./imageRetrievalService";

vi.mock("@/lib/prisma", () => ({
  prisma: { generatedImage: { findUnique: vi.fn(), delete: vi.fn() } },
}));

const findImage = vi.mocked(prisma.generatedImage.findUnique);

beforeEach(() => {
  // 처리한 오류도 console.error로 남기므로 테스트 출력에서만 숨긴다.
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  findImage.mockReset();
});

describe("deleteImage", () => {
  // ApiError 문구는 응답과 Discord로 그대로 나간다. 원래 오류의 메시지는 서버 경로나 쿼리 인자를 담을 수 있어
  // 문구에 쓰지 않고 cause로만 담아 Sentry에서 본다.
  test("삭제하다 난 오류는 정해진 문구로 바꾸고 원래 오류는 cause로 담는다", async () => {
    const dbError = new Error(
      "EPERM: operation not permitted, unlink '/srv/uploads/images/7/a.png'",
    );
    findImage.mockRejectedValue(dbError);

    const error = await imageRetrievalService.deleteImage(1).catch((e) => e);

    expect(error).toMatchObject({
      name: "ApiError",
      message: "이미지 삭제에 실패했습니다.",
      statusCode: 500,
    });
    expect(error.cause).toBe(dbError);
  });

  test("없는 이미지는 404를 그대로 던진다", async () => {
    findImage.mockResolvedValue(null);

    await expect(imageRetrievalService.deleteImage(1)).rejects.toMatchObject({
      message: "이미지를 찾을 수 없습니다.",
      statusCode: 404,
    });
  });
});
