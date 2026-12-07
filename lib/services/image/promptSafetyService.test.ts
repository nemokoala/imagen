import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { Model } from "@/types/model.interfaces";
import { promptSafetyService } from "./promptSafetyService";

vi.mock("@/lib/prisma", () => ({
  prisma: { llmSettings: { findUnique: vi.fn() } },
}));

const findSettings = vi.mocked(prisma.llmSettings.findUnique);
// 정해 두지 않은 호출은 실패시킨다. 실제 JEV로 나가지 않는다.
const fetchMock = vi.fn<typeof fetch>(async () => {
  throw new Error("예상하지 못한 fetch 호출");
});

const jevAnswer = (sexualContent: unknown) =>
  new Response(JSON.stringify({ answers: { sexual_content: sexualContent } }));

const check = (prompt = "해변의 사람들") =>
  promptSafetyService.assertAllowed(prompt, Model.QWEN_IMAGE_21);

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TYPESAFE_API_KEY", "test-key");
  findSettings.mockResolvedValue({ sexualContentFilterEnabled: true } as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
  findSettings.mockReset();
});

describe("검사 대상", () => {
  test("NSFW를 만들 수 없는 모델은 설정도 보지 않는다", async () => {
    await promptSafetyService.assertAllowed("아무 프롬프트", Model.DALL_E_3);

    expect(findSettings).not.toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("필터가 꺼져 있으면 JEV를 부르지 않는다", async () => {
    findSettings.mockResolvedValue({
      sexualContentFilterEnabled: false,
    } as never);

    await check();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  test("설정 행이 없으면 꺼진 것으로 본다", async () => {
    findSettings.mockResolvedValue(null);

    await check();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("판정", () => {
  test("0.7 이상이면 막는다", async () => {
    fetchMock.mockResolvedValue(jevAnswer({ type: "noul", noul: 0.7 }));

    await expect(check()).rejects.toMatchObject({
      code: "SEXUAL_CONTENT_BLOCKED",
      statusCode: 400,
    });
  });

  test("0.7 미만이면 통과한다", async () => {
    fetchMock.mockResolvedValue(jevAnswer({ type: "noul", noul: 0.69 }));

    await expect(check()).resolves.toBeUndefined();
  });

  test("원문 프롬프트를 키와 함께 보낸다", async () => {
    fetchMock.mockResolvedValue(jevAnswer({ type: "noul", noul: 0 }));

    await check("수영복을 입은 사람");

    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(String(init?.body)).state).toBe("수영복을 입은 사람");
    expect(new Headers(init?.headers).get("Authorization")).toBe(
      "Bearer test-key",
    );
  });
});

// 검사하지 못하면 통과시키지 않고 요청을 멈춘다.
describe("검사할 수 없을 때", () => {
  const unavailable = { code: "PROMPT_FILTER_UNAVAILABLE", statusCode: 503 };

  test("키가 없으면 503이다", async () => {
    vi.stubEnv("TYPESAFE_API_KEY", "");

    await expect(check()).rejects.toMatchObject(unavailable);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  test.each([
    ["JEV 오류 응답", () => new Response("error", { status: 500 })],
    ["범위를 벗어난 점수", () => jevAnswer({ type: "noul", noul: 1.5 })],
    ["다른 형식의 답", () => jevAnswer({ type: "bool", noul: 0.1 })],
    ["답이 없음", () => new Response("{}")],
  ])("%s면 503이다", async (_name, response) => {
    fetchMock.mockResolvedValue(response());

    await expect(check()).rejects.toMatchObject(unavailable);
  });

  test("네트워크 오류면 503이다", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    await expect(check()).rejects.toMatchObject(unavailable);
  });

  // 503은 Sentry로 간다. 원래 오류를 담아야 연결 실패인지 응답 형식 문제인지 Sentry에서 보인다.
  test("검사 실패의 원래 오류를 cause로 담는다", async () => {
    const networkError = new TypeError("fetch failed");
    fetchMock.mockRejectedValue(networkError);

    await expect(check()).rejects.toMatchObject({
      ...unavailable,
      cause: networkError,
    });
  });
});
