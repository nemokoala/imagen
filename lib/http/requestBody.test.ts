import { describe, expect, test } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { readJsonBody } from "./requestBody";

const post = (body: string) =>
  new Request("http://localhost/api/x", { method: "POST", body });

describe("readJsonBody", () => {
  test("JSON 본문을 읽어 돌려준다", async () => {
    await expect(readJsonBody(post('{"email":"a@b.c"}'))).resolves.toEqual({
      email: "a@b.c",
    });
  });

  // JSON.parse 오류 메시지는 본문 앞부분을 그대로 담는다. 500으로 두면 그 메시지가 Sentry·Discord로 가고,
  // 누구나 깨진 본문으로 알림을 쏟아내 Sentry 한도를 쓸 수 있다.
  test.each([
    ["JSON이 아닌 본문", "email=a@b.c&password=hunter2"],
    ["닫히지 않은 JSON", '{"password":"hunter2"'],
    ["빈 본문", ""],
  ])("%s는 본문을 담지 않은 400 ApiError로 바꾼다", async (_, body) => {
    const error = await readJsonBody(post(body)).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400, code: "INVALID_JSON" });
    expect((error as ApiError).message).not.toContain("hunter2");
  });

  // 본문을 두 번 읽는 것처럼 서버 코드가 잘못한 경우는 사용자 탓이 아니므로 그대로 던진다.
  test("JSON 문법 오류가 아닌 오류는 그대로 던진다", async () => {
    const request = post("{}");
    await request.text();

    await expect(readJsonBody(request)).rejects.toBeInstanceOf(TypeError);
  });
});
