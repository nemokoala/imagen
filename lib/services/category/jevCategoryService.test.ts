import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { jevCategoryService } from "./jevCategoryService";

vi.mock("@/lib/prisma", () => ({
  prisma: { category: { findMany: vi.fn() } },
}));

const findCategories = vi.mocked(prisma.category.findMany);
// 정해 두지 않은 호출은 실패시킨다. 실제 JEV로 나가지 않는다.
const fetchMock = vi.fn<typeof fetch>(async () => {
  throw new Error("예상하지 못한 fetch 호출");
});

const CATEGORIES = ["a", "b", "c", "d", "e"].map((slug) => ({
  name: `카테고리 ${slug}`,
  slug,
}));

/** 카테고리 순서대로 점수를 매긴 JEV 응답 */
const scored = (...scores: number[]) =>
  new Response(
    JSON.stringify({
      answers: Object.fromEntries(
        scores.map((noul, index) => [
          `category_${index}`,
          { type: "noul", noul },
        ]),
      ),
    }),
  );

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("TYPESAFE_API_KEY", "test-key");
  findCategories.mockResolvedValue(CATEGORIES as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  fetchMock.mockReset();
  findCategories.mockReset();
});

describe("jevCategoryService.suggestCategories", () => {
  test("0.5 이상 중 점수가 높은 3개까지 고른다", async () => {
    fetchMock.mockResolvedValue(scored(0.5, 0.49, 0.9, 0.7, 0.6));

    expect(await jevCategoryService.suggestCategories("노을")).toEqual([
      "c",
      "d",
      "e",
    ]);
  });

  test("0.5는 포함하고, 맞는 것이 없으면 빈 배열이다", async () => {
    fetchMock.mockResolvedValueOnce(scored(0.5, 0, 0, 0, 0));
    expect(await jevCategoryService.suggestCategories("노을")).toEqual(["a"]);

    fetchMock.mockResolvedValueOnce(scored(0.1, 0.2, 0.3, 0.4, 0.49));
    expect(await jevCategoryService.suggestCategories("노을")).toEqual([]);
  });

  test("카테고리마다 질문을 하나씩 보낸다", async () => {
    fetchMock.mockResolvedValue(scored(0, 0, 0, 0, 0));

    await jevCategoryService.suggestCategories("노을 진 바다");

    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body.state).toBe("노을 진 바다");
    expect(Object.keys(body.questions)).toHaveLength(CATEGORIES.length);
    expect(body.questions.category_2.instructions).toContain("(c)");
  });

  test("카테고리가 없으면 JEV를 부르지 않는다", async () => {
    findCategories.mockResolvedValue([]);

    expect(await jevCategoryService.suggestCategories("노을")).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  // 던지면 categoryService가 기존 LLM 추천으로 넘어간다.
  test.each([
    ["키가 없음", () => vi.stubEnv("TYPESAFE_API_KEY", "")],
    [
      "오류 응답",
      () => fetchMock.mockResolvedValue(new Response("", { status: 500 })),
    ],
    [
      "범위를 벗어난 점수",
      () => fetchMock.mockResolvedValue(scored(0.5, 1.2, 0, 0, 0)),
    ],
    ["빠진 답", () => fetchMock.mockResolvedValue(scored(0.5))],
  ])("%s면 던진다", async (_name, arrange) => {
    arrange();

    await expect(
      jevCategoryService.suggestCategories("노을"),
    ).rejects.toThrow();
  });
});
