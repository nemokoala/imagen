import sharp from "sharp";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import { NANO_BANANA_EDIT_IMAGE_MODEL } from "@/constants/model.constants";
import {
  buildNanoBananaEditParts,
  imageLabel,
  runCloudEdit,
  runCloudModel,
  type CloudEditInput,
} from "./cloudRunners";
import { loadEditInputs, parseEditInputs, type EditUpload } from "./jobInputs";
import { GenerationFailedError } from "./localServer";

// 실제 Gemini를 부르지 않는다. SDK 클라이언트가 돌려줄 스트림만 정해 준다.
const { generateContentStream } = vi.hoisted(() => ({
  generateContentStream: vi.fn(),
}));
vi.mock("@google/genai", () => ({
  GoogleGenAI: vi.fn(function () {
    return { models: { generateContentStream } };
  }),
  PersonGeneration: { ALLOW_ALL: "ALLOW_ALL" },
}));
// 디스크 대신 테스트가 만든 이미지를 입력으로 준다.
vi.mock("./jobInputs", () => ({
  parseEditInputs: vi.fn(),
  loadEditInputs: vi.fn(),
}));

const imageBuffer = (width: number, height: number, format: "png" | "jpeg") =>
  sharp({
    create: { width, height, channels: 3, background: { r: 9, g: 9, b: 9 } },
  })
    [format]()
    .toBuffer();

const upload = async (
  width: number,
  height: number,
  mimeType: EditUpload["mimeType"] = "image/png",
): Promise<EditUpload> => ({
  data: await imageBuffer(width, height, "png"),
  mimeType,
});

type FakePart = {
  text?: string;
  thought?: boolean;
  inlineData?: { data: string };
};
async function* stream(...chunks: FakePart[][]) {
  for (const parts of chunks) yield { candidates: [{ content: { parts } }] };
}
const imagePart = async (
  width: number,
  height: number,
  thought = false,
): Promise<FakePart> => ({
  thought,
  inlineData: {
    data: (await imageBuffer(width, height, "jpeg")).toString("base64"),
  },
});

const editInput = (
  prompt = "<image1>에 <image2>의 모자를 씌워줘",
): CloudEditInput => ({
  model: Model.NANO_BANANA,
  prompt,
  inputs: { stored: true },
});

beforeEach(() => {
  generateContentStream.mockReset();
  vi.mocked(parseEditInputs)
    .mockReset()
    .mockReturnValue({
      dir: "d",
      source: { file: "source.png", mimeType: "image/png" },
      references: [],
    });
  vi.mocked(loadEditInputs).mockReset();
});

describe("이미지 라벨", () => {
  test("원본은 <image1>, 참고 이미지는 <image2>부터 말로 부르는 이름도 함께 적는다", () => {
    expect(imageLabel(1)).toContain("<image1>");
    expect(imageLabel(1)).toContain("1번 이미지");
    expect(imageLabel(1)).toContain("original");
    // 보정을 거치면 "image 3"·"the second reference image"처럼 영어로 온다.
    expect(imageLabel(3)).toContain("<image3>");
    expect(imageLabel(3)).toContain("3번 이미지");
    expect(imageLabel(3)).toContain("image 3");
    expect(imageLabel(3)).toContain("reference image 2");
  });

  test("이미지마다 라벨 다음에 이미지를 두고, 지시문은 맨 끝에 둔다", async () => {
    const source = await upload(4, 4);
    const reference = {
      data: Buffer.from("ref"),
      mimeType: "image/jpeg" as const,
    };

    const parts = buildNanoBananaEditParts("모자를 씌워줘", [
      source,
      reference,
    ]);

    expect(parts).toHaveLength(5);
    expect(parts[0]).toEqual({ text: imageLabel(1) });
    expect(parts[1]).toEqual({
      inlineData: {
        mimeType: "image/png",
        data: source.data.toString("base64"),
      },
    });
    expect(parts[2]).toEqual({ text: imageLabel(2) });
    expect(parts[3]).toEqual({
      inlineData: {
        mimeType: "image/jpeg",
        data: Buffer.from("ref").toString("base64"),
      },
    });
    expect(parts[4].text).toContain("모자를 씌워줘");
    expect(parts[4].text).toContain("<image1>");
  });

  test("원본만 있으면 참고 이미지 안내를 붙이지 않는다", async () => {
    const parts = buildNanoBananaEditParts("배경을 바꿔줘", [
      await upload(4, 4),
    ]);
    expect(parts).toHaveLength(3);
    expect(parts[2].text).not.toContain("references");
  });
});

describe("runCloudModel (Nano Banana 생성)", () => {
  test("요청 비율로 만들고, 저장할 크기는 결과 이미지에서 읽는다", async () => {
    generateContentStream.mockResolvedValue(
      stream([await imagePart(756, 1344)]),
    );

    const result = await runCloudModel({
      model: Model.NANO_BANANA,
      prompt: "눈 덮인 오두막",
      ratio: ImageRatio.RATIO_9_16,
    });

    expect(generateContentStream.mock.calls[0][0].config.imageConfig).toEqual({
      aspectRatio: "9:16",
    });
    // 해상도 표(768x1376)가 아니라 실제 크기다.
    expect(result.size).toBe("756x1344");
  });
});

describe("runCloudEdit (Nano Banana)", () => {
  test("원본 비율로 요청하고, 결과 크기·비율은 실제 결과 이미지에서 읽는다", async () => {
    // 세로 원본(1:2)과 가로 참고 이미지. 출력은 원본에 가장 가까운 9:16으로 요청해야 한다.
    const source = await upload(300, 600);
    const reference = await upload(800, 400);
    vi.mocked(loadEditInputs).mockResolvedValue({
      source,
      references: [reference],
    });
    generateContentStream.mockResolvedValue(
      stream(
        [{ text: "구도를 잡는 중" }, await imagePart(10, 10, true)],
        [await imagePart(90, 160)],
      ),
    );

    const result = await runCloudEdit(editInput());

    const request = generateContentStream.mock.calls[0][0];
    expect(request.config.imageConfig).toEqual({ aspectRatio: "9:16" });
    expect(request.contents[0].parts).toEqual(
      buildNanoBananaEditParts(editInput().prompt, [source, reference]),
    );
    // 생각 단계의 중간 이미지(10x10)가 아니라 마지막 이미지를 쓴다.
    expect(result).toMatchObject({
      size: "90x160",
      ratio: "9:16",
      model: NANO_BANANA_EDIT_IMAGE_MODEL,
    });
    expect((await sharp(result.buffer).metadata()).format).toBe("jpeg");
  });

  test("생각 파트의 이미지는 결과보다 뒤에 와도 쓰지 않는다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(100, 100),
      references: [],
    });
    generateContentStream.mockResolvedValue(
      stream([await imagePart(64, 64), await imagePart(10, 10, true)]),
    );

    const result = await runCloudEdit(editInput("배경을 바꿔줘"));

    expect(result.size).toBe("64x64");
  });

  test("가로 원본은 가로 비율로 요청한다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(1920, 1080),
      references: [],
    });
    generateContentStream.mockResolvedValue(stream([await imagePart(160, 90)]));

    const result = await runCloudEdit(editInput("배경을 바꿔줘"));

    expect(generateContentStream.mock.calls[0][0].config.imageConfig).toEqual({
      aspectRatio: "16:9",
    });
    expect(result).toMatchObject({ size: "160x90", ratio: "16:9" });
  });

  test("공급자가 거절하면 사용자에게 보일 문장으로 생성 실패를 던진다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(10, 10),
      references: [],
    });
    generateContentStream.mockRejectedValue(
      new Error(
        JSON.stringify({ error: { message: "The request was blocked." } }),
      ),
    );

    const error = await runCloudEdit(editInput()).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GenerationFailedError);
    expect((error as Error).message).toBe(
      "이미지 생성이 차단되었습니다. 프롬프트를 수정해주세요.",
    );
  });

  test("두 겹으로 싸인 입력 이미지 오류도 JSON 원문 대신 한국어 문장으로 바꾼다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(10, 10),
      references: [],
    });
    // 깨진 참고 이미지를 보냈을 때 실제 Gemini가 돌려준 오류 모양(2026-12-14 실호출).
    const inner = JSON.stringify(
      {
        error: {
          code: 400,
          message:
            "Unable to process input image. Please retry or report in ...",
          status: "INVALID_ARGUMENT",
        },
      },
      null,
      2,
    );
    generateContentStream.mockRejectedValue(
      new Error(
        JSON.stringify({
          error: { message: inner, code: 400, status: "Bad Request" },
        }),
      ),
    );

    const error = await runCloudEdit(editInput()).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GenerationFailedError);
    expect((error as Error).message).toBe(
      "입력 이미지를 처리하지 못했습니다. 다른 이미지로 다시 시도해주세요.",
    );
  });

  test("두 겹으로 싸인 다른 오류는 안쪽 문장만 보인다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(10, 10),
      references: [],
    });
    const inner = JSON.stringify({
      error: { code: 500, message: "Internal error encountered." },
    });
    generateContentStream.mockRejectedValue(
      new Error(JSON.stringify({ error: { message: inner, code: 500 } })),
    );

    await expect(runCloudEdit(editInput())).rejects.toThrow(
      "Internal error encountered.",
    );
    await expect(runCloudEdit(editInput())).rejects.not.toThrow("{");
  });

  // Gemini SDK는 fetch 실패를 `exception ${원래 오류} sending request` 문자열로 감싸 원인을 버린다.
  test.each([
    [
      "연결 실패",
      "exception TypeError: fetch failed sending request",
      "AI 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.",
    ],
    [
      "요청 단계 시간 초과",
      "exception TimeoutError: The operation was aborted due to timeout sending request",
      "AI 응답이 늦어 생성을 중단했습니다.",
    ],
  ])(
    "Gemini %s는 영어 원문 대신 한국어 안내로 바꾼다",
    async (_, raw, expected) => {
      vi.mocked(loadEditInputs).mockResolvedValue({
        source: await upload(10, 10),
        references: [],
      });
      generateContentStream.mockRejectedValue(new Error(raw));

      const error = await runCloudEdit(editInput()).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(GenerationFailedError);
      expect((error as Error).message).toBe(expected);
    },
  );

  test("결과에 이미지가 없으면 생성 실패다", async () => {
    vi.mocked(loadEditInputs).mockResolvedValue({
      source: await upload(10, 10),
      references: [],
    });
    generateContentStream.mockResolvedValue(
      stream([{ text: "이 요청은 처리할 수 없어요." }]),
    );

    await expect(runCloudEdit(editInput())).rejects.toThrow(
      GenerationFailedError,
    );
  });

  test("마스크가 남은 작업은 공급자를 부르지 않고 실패한다", async () => {
    vi.mocked(parseEditInputs).mockReturnValue({
      dir: "d",
      source: { file: "source.png", mimeType: "image/png" },
      references: [],
      mask: { file: "mask.png", mimeType: "image/png" },
    });

    await expect(runCloudEdit(editInput())).rejects.toThrow(
      GenerationFailedError,
    );
    expect(generateContentStream).not.toHaveBeenCalled();
  });

  test("입력 정보가 올바르지 않으면 생성 실패다", async () => {
    vi.mocked(parseEditInputs).mockReturnValue(null);

    await expect(runCloudEdit(editInput())).rejects.toThrow(
      GenerationFailedError,
    );
    expect(generateContentStream).not.toHaveBeenCalled();
  });

  test("편집을 지원하지 않는 클라우드 모델은 생성 실패다", async () => {
    const error = await runCloudEdit({
      ...editInput(),
      model: Model.DALL_E_3,
    }).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(GenerationFailedError);
    expect((error as Error).message).toBe("편집을 지원하지 않는 모델입니다.");
    expect(generateContentStream).not.toHaveBeenCalled();
  });
});

describe("runCloudModel (DALL-E 3 연결 실패)", () => {
  // 테스트 환경의 OPENAI_BASE_URL은 닫힌 주소(127.0.0.1:1)라 실제로 연결이 거부된다.
  test("OpenAI 연결 오류도 한국어 안내로 바꾼다", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-only-key");
    try {
      const error = await runCloudModel({
        model: Model.DALL_E_3,
        prompt: "등대",
        ratio: ImageRatio.RATIO_1_1,
      }).catch((e: unknown) => e);

      expect(error).toBeInstanceOf(GenerationFailedError);
      expect((error as Error).message).toBe(
        "AI 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.",
      );
    } finally {
      vi.unstubAllEnvs();
    }
  }, 15_000);
});
