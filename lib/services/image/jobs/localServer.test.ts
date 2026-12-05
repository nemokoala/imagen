import { afterEach, describe, expect, test, vi } from "vitest";
import {
  GenerationFailedError,
  LocalServerUnavailableError,
  localFetch,
  readLocalBuffer,
  readLocalJson,
} from "./localServer";

// 워커는 이 구분으로 "대기열로 되돌릴지(Unavailable)"와 "실패·환불할지(GenerationFailed)"를 정한다.

/** 본문을 읽는 도중 연결이 끊긴 응답 */
const brokenBodyResponse = () =>
  new Response(
    new ReadableStream({
      start(controller) {
        controller.error(new Error("연결 끊김"));
      },
    }),
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("localFetch", () => {
  test("서버에 닿지 않으면 LocalServerUnavailableError다", async () => {
    const cause = new TypeError("fetch failed");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(cause));

    const error = await localFetch("http://ai.local/prompt").catch((e) => e);

    expect(error).toBeInstanceOf(LocalServerUnavailableError);
    expect(error.cause).toBe(cause);
  });

  test.each([502, 503, 504])(
    "프록시가 %i를 주면 서버가 꺼진 것으로 본다",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response(null, { status })),
      );

      await expect(localFetch("http://ai.local/prompt")).rejects.toBeInstanceOf(
        LocalServerUnavailableError,
      );
    },
  );

  test.each([200, 400, 500])(
    "%i는 그대로 돌려준다(판단은 호출한 쪽이 한다)",
    async (status) => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue(new Response(null, { status })),
      );

      const response = await localFetch("http://ai.local/prompt");

      expect(response.status).toBe(status);
    },
  );

  test("제한 시간 신호를 붙여 보낸다", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);

    await localFetch("http://ai.local/prompt", {
      method: "POST",
      timeoutMs: 5000,
    });

    const init = fetchMock.mock.calls[0][1] as RequestInit;
    expect(init.method).toBe("POST");
    expect(init.signal).toBeInstanceOf(AbortSignal);
    expect(init).not.toHaveProperty("timeoutMs");
  });
});

describe("readLocalJson", () => {
  test("JSON을 읽는다", async () => {
    await expect(
      readLocalJson(new Response('{"prompt_id":"abc"}')),
    ).resolves.toEqual({ prompt_id: "abc" });
  });

  test("해석할 수 없는 응답은 생성 실패다", async () => {
    await expect(
      readLocalJson(new Response("<html>오류</html>")),
    ).rejects.toBeInstanceOf(GenerationFailedError);
  });

  test("본문을 받다 끊기면 서버가 꺼진 것이다", async () => {
    await expect(readLocalJson(brokenBodyResponse())).rejects.toBeInstanceOf(
      LocalServerUnavailableError,
    );
  });
});

describe("readLocalBuffer", () => {
  test("본문을 Buffer로 읽는다", async () => {
    const buffer = await readLocalBuffer(new Response(new Uint8Array([1, 2])));
    expect([...buffer]).toEqual([1, 2]);
  });

  test("이미지를 받다 끊기면 서버가 꺼진 것이다", async () => {
    await expect(readLocalBuffer(brokenBodyResponse())).rejects.toBeInstanceOf(
      LocalServerUnavailableError,
    );
  });
});
