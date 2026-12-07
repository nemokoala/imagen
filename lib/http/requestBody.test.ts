import { describe, expect, test } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { readFormDataBody, readJsonBody } from "./requestBody";

const post = (body: string) =>
  new Request("http://localhost/api/x", { method: "POST", body });

const BOUNDARY = "----imagen-test";

const multipart = (
  body: string,
  contentType = `multipart/form-data; boundary=${BOUNDARY}`,
) =>
  new Request("http://localhost/api/x", {
    method: "PATCH",
    headers: { "content-type": contentType },
    body,
  });

const field = (name: string, value: string) =>
  `--${BOUNDARY}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`;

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

describe("readFormDataBody", () => {
  test("multipart 본문을 읽어 FormData로 돌려준다", async () => {
    const form = await readFormDataBody(
      multipart(`${field("nickname", "코알라")}--${BOUNDARY}--\r\n`),
    );

    expect(form.get("nickname")).toBe("코알라");
  });

  // request.formData()는 이런 본문에서 TypeError를 던져 500이 되고 Sentry·Discord로 간다.
  // 사용자가 보낸 본문이 잘못된 것이므로 400으로 돌려준다.
  test.each<[string, () => Request]>([
    ["multipart가 아닌 본문", () => post("nickname=a&password=hunter2")],
    [
      "JSON 본문",
      () => multipart('{"password":"hunter2"}', "application/json"),
    ],
    [
      "Content-Type에 경계가 없는 multipart",
      () => multipart(field("password", "hunter2"), "multipart/form-data"),
    ],
    [
      "Content-Type과 다른 경계로 나눈 본문",
      () =>
        multipart(
          `${field("password", "hunter2")}--${BOUNDARY}--\r\n`,
          "multipart/form-data; boundary=other",
        ),
    ],
    ["닫는 경계가 없는 본문", () => multipart(field("password", "hunter2"))],
    [
      // 파서가 decodeURIComponent에서 TypeError가 아닌 URIError를 던진다.
      "파일 이름의 퍼센트 인코딩이 깨진 본문",
      () =>
        multipart(
          `--${BOUNDARY}\r\nContent-Disposition: form-data; name="image"; filename*=utf-8''%\r\n\r\nhunter2\r\n--${BOUNDARY}--\r\n`,
        ),
    ],
    [
      "스트림으로 받은 깨진 본문",
      // Next는 라우트에 본문을 스트림으로 넘긴다.
      () =>
        new Request("http://localhost/api/x", {
          method: "PATCH",
          headers: {
            "content-type": `multipart/form-data; boundary=${BOUNDARY}`,
          },
          body: new ReadableStream({
            start(controller) {
              controller.enqueue(
                new TextEncoder().encode(field("password", "hunter2")),
              );
              controller.close();
            },
          }),
          duplex: "half",
        } as RequestInit),
    ],
  ])("%s는 본문을 담지 않은 400 ApiError로 바꾼다", async (_, makeRequest) => {
    const error = await readFormDataBody(makeRequest()).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400, code: "INVALID_FORM_DATA" });
    expect((error as ApiError).message).not.toContain("hunter2");
  });

  // 본문을 두 번 읽는 것은 서버 코드 잘못이다. 깨진 본문과 같은 TypeError라도 400으로 감추지 않는다.
  test.each<[string, (request: Request) => unknown]>([
    ["이미 읽은 본문", (request) => request.text()],
    ["다른 곳에서 잡은 본문 스트림", (request) => request.body?.getReader()],
  ])("%s는 그대로 던진다", async (_, consume) => {
    const request = multipart(
      `${field("nickname", "코알라")}--${BOUNDARY}--\r\n`,
    );
    await consume(request);

    const error = await readFormDataBody(request).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(TypeError);
    expect(error).not.toBeInstanceOf(ApiError);
  });
});
