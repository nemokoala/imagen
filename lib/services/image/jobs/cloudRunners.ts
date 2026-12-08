import OpenAI from "openai";
import { GoogleGenAI, PersonGeneration } from "@google/genai";
import {
  MODEL_RATIO_CONFIG,
  getResolution,
  type CloudModel,
} from "@/constants/model.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import type { ImageRunResult } from "./imageJobService";
import { GenerationFailedError } from "./localServer";

export interface CloudRunInput {
  model: CloudModel;
  prompt: string;
  ratio: ImageRatio;
}

// 실행 중인 클라우드 작업은 진행 메시지를 갱신하지 않는다. recoverStale(15분)이 살아 있는 호출을
// 끊지 않도록 재시도를 포함해도 그보다 훨씬 짧게 끝나게 둔다.
const CLOUD_TIMEOUT_MS = 3 * 60_000;

// 키가 없으면 OpenAI 생성자가 던진다. 모듈을 불러오기만 해도 깨지지 않게 처음 쓸 때 만든다.
let openaiClient: OpenAI | undefined;
const openai = () =>
  (openaiClient ??= new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: CLOUD_TIMEOUT_MS,
    maxRetries: 1,
  }));

let geminiClient: GoogleGenAI | undefined;
const gemini = () =>
  (geminiClient ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }));

async function runDallE(input: CloudRunInput): Promise<ImageRunResult> {
  const resolution = getResolution(Model.DALL_E_3, input.ratio);
  const result = await openai().images.generate({
    model: Model.DALL_E_3,
    prompt: input.prompt,
    size: resolution.size as "1024x1024" | "1024x1792" | "1792x1024",
  });

  const url = result.data?.[0]?.url;
  if (!url) throw new GenerationFailedError("이미지 생성에 실패했습니다.");

  // DALL-E는 결과를 잠시 열리는 주소로 준다. 받지 못하면 다시 생성하지 않고 실패로 끝내 환불한다.
  const response = await fetch(url, {
    signal: AbortSignal.timeout(CLOUD_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new GenerationFailedError(
      `생성된 이미지를 받지 못했습니다. (${response.status})`,
    );
  }
  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    size: resolution.size,
  };
}

async function runGoogleImagen(input: CloudRunInput): Promise<ImageRunResult> {
  const response = await gemini().models.generateImages({
    model: "models/imagen-4.0-generate-001",
    prompt: input.prompt,
    config: {
      numberOfImages: 1,
      outputMimeType: "image/jpeg",
      personGeneration: PersonGeneration.ALLOW_ALL,
      aspectRatio:
        MODEL_RATIO_CONFIG[Model.GOOGLE_IMAGEN].aspectRatioMap?.[input.ratio] ??
        "1:1",
      imageSize: "1K",
      abortSignal: AbortSignal.timeout(CLOUD_TIMEOUT_MS),
    },
  });

  const imageData = response?.generatedImages?.[0]?.image?.imageBytes;
  if (!imageData)
    throw new GenerationFailedError("이미지 생성에 실패했습니다.");

  return {
    buffer: Buffer.from(imageData, "base64"),
    size: getResolution(Model.GOOGLE_IMAGEN, input.ratio).size,
  };
}

async function runNanoBanana(input: CloudRunInput): Promise<ImageRunResult> {
  const response = await gemini().models.generateContentStream({
    model: "gemini-nano-banana-2.1",
    config: {
      responseModalities: ["IMAGE", "TEXT"],
      imageConfig: {
        aspectRatio:
          MODEL_RATIO_CONFIG[Model.NANO_BANANA].aspectRatioMap?.[input.ratio] ??
          "1:1",
      },
      abortSignal: AbortSignal.timeout(CLOUD_TIMEOUT_MS),
    },
    contents: [
      {
        role: "user",
        parts: [
          { text: `Create an image based on this prompt: ${input.prompt}` },
        ],
      },
    ],
  });

  // Nano Banana 2.1은 생각 단계에서 구도를 잡는 중간 이미지를 먼저 만들고 마지막 이미지가 최종 결과다.
  // 텍스트 파트가 이미지보다 앞에 올 수도 있어서 모든 파트를 보고, 생각 파트를 건너뛴 마지막 이미지를 쓴다.
  let imageData: string | undefined;
  for await (const chunk of response) {
    for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
      if (part.thought || !part.inlineData?.data) continue;
      imageData = part.inlineData.data;
    }
  }
  if (!imageData)
    throw new GenerationFailedError("이미지 생성에 실패했습니다.");

  return {
    buffer: Buffer.from(imageData, "base64"),
    size: getResolution(Model.NANO_BANANA, input.ratio).size,
  };
}

const CLOUD_RUNNERS: Record<
  CloudModel,
  (input: CloudRunInput) => Promise<ImageRunResult>
> = {
  [Model.DALL_E_3]: runDallE,
  [Model.GOOGLE_IMAGEN]: runGoogleImagen,
  [Model.NANO_BANANA]: runNanoBanana,
};

/** 공급자 오류를 사용자에게 보일 문장으로 바꾼다. Gemini는 본문 JSON을 메시지에 담아 던지기도 한다. */
function toUserMessage(error: unknown): string {
  if (
    error instanceof OpenAI.APIConnectionTimeoutError ||
    (error instanceof Error && error.name === "TimeoutError")
  ) {
    return "AI 응답이 늦어 생성을 중단했습니다.";
  }

  // OpenAI는 본문의 오류 문장만 따로 담아 두고, message에는 "400 ..."처럼 상태 코드를 붙인다.
  const openaiMessage =
    error instanceof OpenAI.APIError
      ? (error.error as { message?: unknown } | undefined)?.message
      : undefined;
  let message =
    typeof openaiMessage === "string"
      ? openaiMessage
      : error instanceof Error
        ? error.message
        : "";
  try {
    message = JSON.parse(message)?.error?.message || message;
  } catch {}
  if (message.includes("blocked")) {
    return "이미지 생성이 차단되었습니다. 프롬프트를 수정해주세요.";
  }
  return message || "이미지 생성 중 오류가 발생했습니다.";
}

/**
 * 외부 API로 이미지를 만든다. 공급자가 거절하거나 연결이 끊기는 등 호출에서 난 오류는 모두
 * GenerationFailedError로 바꿔, 실행하는 쪽이 실패로 끝내고 환불하게 한다.
 */
export async function runCloudModel(
  input: CloudRunInput,
): Promise<ImageRunResult> {
  try {
    return await CLOUD_RUNNERS[input.model](input);
  } catch (error) {
    if (error instanceof GenerationFailedError) throw error;
    throw new GenerationFailedError(toUserMessage(error), { cause: error });
  }
}
