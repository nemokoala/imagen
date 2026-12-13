import { beforeEach, describe, expect, test, vi } from "vitest";
import { prisma } from "@/lib/prisma";
import { llmService } from "./llmService";
import { ollamaService } from "./ollamaService";

// 실제 Ollama·Gemini를 부르지 않는다. 설정에 따라 provider를 부르는지만 본다.
vi.mock("./ollamaService", () => ({
  ollamaService: {
    translateText: vi.fn(),
    translateEditInstruction: vi.fn(),
    enhance: vi.fn(),
  },
}));
vi.mock("./geminiLlmService", () => ({ geminiLlmService: {} }));

beforeEach(async () => {
  await prisma.llmSettings.deleteMany();
  vi.mocked(ollamaService.translateText).mockReset().mockResolvedValue("en");
  vi.mocked(ollamaService.translateEditInstruction)
    .mockReset()
    .mockResolvedValue("en");
});

describe("isPromptEnhanceEnabled", () => {
  test("설정 행이 없으면 켜져 있다고 본다", async () => {
    expect(await llmService.isPromptEnhanceEnabled()).toBe(true);
  });

  test("관리자가 끈 값을 그대로 돌려준다", async () => {
    await prisma.llmSettings.create({
      data: { id: 1, promptEnhanceEnabled: false },
    });

    expect(await llmService.isPromptEnhanceEnabled()).toBe(false);
  });
});

// 관리자 번역 스위치를 없앴다. 예전에 꺼 둔 값(translateEnabled=false)이 DB에 남아 있어도 번역한다.
describe("번역은 늘 돈다", () => {
  beforeEach(async () => {
    await prisma.llmSettings.create({
      data: { id: 1, provider: "ollama", translateEnabled: false },
    });
  });

  test("생성 프롬프트", async () => {
    expect(await llmService.translateText("바닷가 고양이")).toBe("en");
    expect(ollamaService.translateText).toHaveBeenCalledOnce();
  });

  test("편집 지시문", async () => {
    expect(
      await llmService.translateEditInstruction("배경을 바다로", true, 2),
    ).toBe("en");
    // 이미지 수를 넘겨야 LLM이 "2번 이미지"를 <image2>로 바꿀 수 있다.
    expect(
      ollamaService.translateEditInstruction,
    ).toHaveBeenCalledExactlyOnceWith(
      "배경을 바다로",
      expect.any(String),
      true,
      2,
    );
  });
});
