import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { llmService } from "@/lib/services/llmService";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import { loadWorkflow, runComfyWorkflow } from "./comfyClient";
import { runLocalModel, type LocalRunContext } from "./localRunners";

vi.mock("@/lib/services/llmService", () => ({
  llmService: { translateText: vi.fn(), translateEditInstruction: vi.fn() },
}));
// ComfyUI에 보내지 않고, 실행기가 만든 워크플로만 받아 둔다.
vi.mock("./comfyClient", () => ({
  getComfyUrl: vi.fn(() => "http://127.0.0.1:1"),
  loadWorkflow: vi.fn(),
  randomSeed: vi.fn(() => 1),
  runComfyWorkflow: vi.fn(),
  uploadComfyImage: vi.fn(async () => "source.png"),
}));
vi.mock("./jobInputs", () => ({
  parseEditInputs: vi.fn(() => ({ dir: "d", source: {}, references: [] })),
  loadEditInputs: vi.fn(async () => ({ source: {}, references: [] })),
}));

const translateText = vi.mocked(llmService.translateText);
const translateEditInstruction = vi.mocked(llmService.translateEditInstruction);

// 노드 번호만 맞춘 빈 워크플로. 실행기가 채운 값을 꺼내 본다.
type Workflow = Record<string, { inputs: Record<string, unknown> }>;
let workflow: Workflow;

// 너비·높이만 읽히는 PNG 머리(편집 결과의 크기를 읽는다).
const pngHeader = () => {
  const buffer = Buffer.alloc(24);
  buffer.write("\x89PNG", 0, "latin1");
  buffer.writeUInt32BE(64, 16);
  buffer.writeUInt32BE(64, 20);
  return buffer;
};

const context = (): LocalRunContext => ({
  externalId: null,
  onSubmitted: vi.fn(async () => {}),
  onProgress: vi.fn(async () => {}),
  reportError: vi.fn(),
});

const aiServerDown = () =>
  new ApiError("AI 서비스 상태 확인 중 오류가 발생했습니다.", 500);

beforeEach(() => {
  workflow = Object.fromEntries(
    ["3", "4", "5", "6", "7", "13"].map((id) => [id, { inputs: {} }]),
  );
  vi.mocked(loadWorkflow).mockImplementation(async () => workflow as never);
  vi.mocked(runComfyWorkflow).mockImplementation(async (options) => {
    await options.buildWorkflow();
    return pngHeader();
  });
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  translateText.mockReset();
  translateEditInstruction.mockReset();
});

// 번역이 안 돼도 원문으로 생성은 계속한다. 다만 번역 LLM 장애·설정 오류는 Sentry에서 봐야 하므로
// 워커에 알린다(워커가 작업의 사용자·모델을 붙여 보낸다).
describe("번역 실패", () => {
  test("프롬프트 번역에 실패하면 원문으로 생성하고 오류를 알린다", async () => {
    const error = aiServerDown();
    translateText.mockRejectedValue(error);
    const ctx = context();

    const result = await runLocalModel(
      {
        kind: "GENERATE",
        model: Model.Z_IMAGE,
        prompt: "고양이",
        ratio: ImageRatio.RATIO_1_1,
        inputs: null,
      },
      ctx,
    );

    expect(workflow["6"].inputs.text).toBe("고양이");
    expect(result.translatedPrompt).toBeUndefined();
    expect(ctx.reportError).toHaveBeenCalledExactlyOnceWith(error);
  });

  test("편집 지시문 변환에 실패하면 원문 지시문으로 편집하고 오류를 알린다", async () => {
    const error = aiServerDown();
    translateEditInstruction.mockRejectedValue(error);
    const ctx = context();

    await runLocalModel(
      {
        kind: "EDIT",
        model: Model.QWEN_IMAGE_21,
        prompt: "배경을 바다로",
        ratio: ImageRatio.RATIO_1_1,
        inputs: {},
      },
      ctx,
    );

    expect(workflow["5"].inputs.prompt).toBe("Edit <image1>: 배경을 바다로");
    expect(ctx.reportError).toHaveBeenCalledExactlyOnceWith(error);
  });

  test("번역에 성공하면 알리지 않는다", async () => {
    translateText.mockResolvedValue("a cat");
    const ctx = context();

    await runLocalModel(
      {
        kind: "GENERATE",
        model: Model.Z_IMAGE,
        prompt: "고양이",
        ratio: ImageRatio.RATIO_1_1,
        inputs: null,
      },
      ctx,
    );

    expect(workflow["6"].inputs.text).toBe("a cat");
    expect(ctx.reportError).not.toHaveBeenCalled();
  });
});
