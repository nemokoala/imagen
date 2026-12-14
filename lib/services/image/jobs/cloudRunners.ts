import OpenAI from "openai";
import {
  GoogleGenAI,
  PersonGeneration,
  type GenerateContentResponse,
  type Part,
} from "@google/genai";
import {
  MODEL_RATIO_CONFIG,
  getResolution,
  type CloudModel,
} from "@/constants/model.constants";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  closestGeminiAspectRatio,
  closestRatio,
  readImageSize,
} from "./imageDimensions";
import type { ImageRunResult } from "./imageJobService";
import { loadEditInputs, parseEditInputs, type EditUpload } from "./jobInputs";
import { GenerationFailedError } from "./localServer";

export interface CloudRunInput {
  model: CloudModel;
  prompt: string;
  ratio: ImageRatio;
}

/** 클라우드 편집 실행 입력. 비율은 원본을 따르므로 받지 않는다. */
export interface CloudEditInput {
  model: CloudModel;
  /** 편집 지시문(보정했으면 보정 결과) */
  prompt: string;
  /** 편집 작업의 입력 파일 정보(ImageJob.inputs) */
  inputs: unknown;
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

// 생성·편집이 같은 모델을 쓴다. Nano Banana 3은 2.1과 단가가 같아(2026-12 기준 1K 이미지 1장 $0.0336) 바꿨다.
const NANO_BANANA_MODEL_ID = "gemini-nano-banana-3";
// 갤러리에 저장하는 편집 결과의 모델 이름. Qwen 편집(Qwen-Image-2.1-Edit)처럼 생성과 구분한다.
// 작업(ImageJob.model)은 nano-banana 그대로 두어야 크레딧·하루 한도·모델 켜짐 확인이 맞는다.
export const NANO_BANANA_EDIT_IMAGE_MODEL = "nano-banana-edit";

/**
 * Nano Banana(2.1·3)는 생각 단계에서 구도를 잡는 중간 이미지를 먼저 만들고 마지막 이미지가 최종 결과다.
 * 텍스트 파트가 이미지보다 앞에 올 수도 있어서 모든 파트를 보고, 생각 파트를 건너뛴 마지막 이미지를 쓴다.
 */
async function readFinalImage(
  stream: AsyncGenerator<GenerateContentResponse>,
): Promise<Buffer> {
  let imageData: string | undefined;
  for await (const chunk of stream) {
    for (const part of chunk.candidates?.[0]?.content?.parts ?? []) {
      if (part.thought || !part.inlineData?.data) continue;
      imageData = part.inlineData.data;
    }
  }
  if (!imageData)
    throw new GenerationFailedError("이미지 생성에 실패했습니다.");
  return Buffer.from(imageData, "base64");
}

async function runNanoBanana(input: CloudRunInput): Promise<ImageRunResult> {
  const response = await gemini().models.generateContentStream({
    model: NANO_BANANA_MODEL_ID,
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

  // 크기는 해상도 표가 아니라 결과에서 읽는다. 모델 버전마다 같은 비율의 크기가 달라서다
  // (9:16이 2.1은 768x1376, 3은 756x1344였다). 이미지 틀은 이 크기로 잡는다.
  const buffer = await readFinalImage(response);
  const { width, height } = await readImageSize(buffer);
  return { buffer, size: `${width}x${height}` };
}

/**
 * 이미지마다 앞에 번호 라벨을 붙인다. 지시문은 <image2> 같은 자리 표시나 "2번 이미지"처럼 말로 이미지를 가리키고,
 * 보정을 거치면 "image 2"·"the second reference image"처럼 영어로 온다. Qwen과 달리 지시문을 자리 표시로
 * 바꾸는 변환을 거치지 않으므로, 라벨에 이 호칭들을 모두 적어 모델이 지시문의 번호와 이미지를 짝짓게 한다.
 * <image1>은 원본, 참고 이미지는 추가한 순서대로 <image2>부터다(imageSlots.ts와 같은 규칙).
 */
export function imageLabel(slot: number): string {
  return slot === 1
    ? '<image1> (image 1, "1번 이미지", the original image to edit):'
    : `<image${slot}> (image ${slot}, "${slot}번 이미지", reference image ${slot - 1}):`;
}

/** 이미지 파트(라벨 + inlineData)를 원본부터 차례로 두고 마지막에 지시문을 둔다. */
export function buildNanoBananaEditParts(
  instruction: string,
  images: readonly EditUpload[],
): Part[] {
  const imageParts = images.flatMap((image, index): Part[] => [
    { text: imageLabel(index + 1) },
    {
      inlineData: {
        mimeType: image.mimeType,
        data: image.data.toString("base64"),
      },
    },
  ]);
  const referenceNote =
    images.length > 1
      ? " Use the other images only as references for what the instruction asks."
      : "";
  return [
    ...imageParts,
    {
      text: `Edit <image1> by following the instruction below and return the edited <image1>.${referenceNote}\nInstruction: ${instruction}`,
    },
  ];
}

async function runNanoBananaEdit(
  input: CloudEditInput,
): Promise<ImageRunResult> {
  const stored = parseEditInputs(input.inputs);
  if (!stored)
    throw new GenerationFailedError("편집 입력 정보가 올바르지 않습니다.");
  // 접수 라우트가 막지만, 마스크가 남은 작업을 마스크 없이 편집하면 사용자가 칠하지 않은 곳까지 바뀐다.
  if (stored.mask) {
    throw new GenerationFailedError(
      "이 모델은 칠한 곳만 편집하기를 지원하지 않습니다.",
    );
  }
  const { source, references } = await loadEditInputs(stored);
  const sourceSize = await readImageSize(source.data);

  const response = await gemini().models.generateContentStream({
    model: NANO_BANANA_MODEL_ID,
    config: {
      responseModalities: ["IMAGE", "TEXT"],
      imageConfig: {
        aspectRatio: closestGeminiAspectRatio(
          sourceSize.width,
          sourceSize.height,
        ),
      },
      abortSignal: AbortSignal.timeout(CLOUD_TIMEOUT_MS),
    },
    contents: [
      {
        role: "user",
        parts: buildNanoBananaEditParts(input.prompt, [source, ...references]),
      },
    ],
  });

  // 결과 크기는 요청한 비율이 아니라 실제 결과에서 읽는다. 공급자가 PNG가 아닌 형식으로 줄 수도 있다.
  const buffer = await readFinalImage(response);
  const { width, height } = await readImageSize(buffer);
  return {
    buffer,
    size: `${width}x${height}`,
    ratio: closestRatio(width, height),
    model: NANO_BANANA_EDIT_IMAGE_MODEL,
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

// 편집을 지원하는 클라우드 모델만 둔다. 어떤 모델이 편집 탭에 뜨는지는 EDIT_MODELS가 정한다.
const CLOUD_EDIT_RUNNERS: Partial<
  Record<CloudModel, (input: CloudEditInput) => Promise<ImageRunResult>>
> = {
  [Model.NANO_BANANA]: runNanoBananaEdit,
};

// 작업 실패 사유(ImageJob.error)로 DB에 남는 문구라 API 오류 번역표(apiErrorMessages)에 넣지 않는다.
const TIMEOUT_REASON = "AI 응답이 늦어 생성을 중단했습니다.";
const CONNECTION_REASON =
  "AI 서비스에 연결하지 못했습니다. 잠시 후 다시 시도해주세요.";

// Gemini SDK는 fetch 실패를 `exception ${원래 오류} sending request` 문자열로 감싸고 원래 오류를 버린다.
// 남은 단서가 이 문자열뿐이라 여기서 원래 오류의 이름을 꺼낸다.
const GEMINI_REQUEST_FAILURE = /^exception (\w+)\b[\s\S]* sending request$/;

/** 공급자 오류를 사용자에게 보일 문장으로 바꾼다. Gemini는 본문 JSON을 메시지에 담아 던지기도 한다. */
function toUserMessage(error: unknown): string {
  if (
    error instanceof OpenAI.APIConnectionTimeoutError ||
    (error instanceof Error && error.name === "TimeoutError")
  ) {
    return TIMEOUT_REASON;
  }
  // 시간 초과(위)를 뺀 연결 실패. SDK 원문("Connection error.", "fetch failed")은 사용자가 할 수 있는 일을 알려 주지 않는다.
  if (error instanceof OpenAI.APIConnectionError) return CONNECTION_REASON;
  const geminiFailure =
    error instanceof Error
      ? GEMINI_REQUEST_FAILURE.exec(error.message)?.[1]
      : undefined;
  if (geminiFailure) {
    return geminiFailure === "TimeoutError" || geminiFailure === "AbortError"
      ? TIMEOUT_REASON
      : CONNECTION_REASON;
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
  // Gemini는 본문 JSON의 message에 다시 JSON을 담아 두 겹으로 오기도 한다(입력 이미지 오류 400에서 확인).
  // 사용자에게 JSON 원문이 보이지 않도록 몇 겹까지 벗긴다.
  for (let depth = 0; depth < 3; depth++) {
    try {
      const inner = JSON.parse(message)?.error?.message;
      if (typeof inner !== "string" || !inner) break;
      message = inner;
    } catch {
      break;
    }
  }
  if (message.includes("blocked")) {
    return "이미지 생성이 차단되었습니다. 프롬프트를 수정해주세요.";
  }
  if (message.includes("Unable to process input image")) {
    return "입력 이미지를 처리하지 못했습니다. 다른 이미지로 다시 시도해주세요.";
  }
  return message || "이미지 생성 중 오류가 발생했습니다.";
}

/** 공급자 호출에서 난 오류를 GenerationFailedError로 바꿔, 실행하는 쪽이 실패로 끝내고 환불하게 한다. */
async function asGenerationFailure<T>(call: () => Promise<T>): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (error instanceof GenerationFailedError) throw error;
    throw new GenerationFailedError(toUserMessage(error), { cause: error });
  }
}

/**
 * 외부 API로 이미지를 만든다. 공급자가 거절하거나 연결이 끊기는 등 호출에서 난 오류는 모두
 * GenerationFailedError로 바꿔, 실행하는 쪽이 실패로 끝내고 환불하게 한다.
 */
export async function runCloudModel(
  input: CloudRunInput,
): Promise<ImageRunResult> {
  return asGenerationFailure(() => CLOUD_RUNNERS[input.model](input));
}

/** 외부 API로 이미지를 편집한다. 오류 처리는 runCloudModel과 같다. */
export async function runCloudEdit(
  input: CloudEditInput,
): Promise<ImageRunResult> {
  return asGenerationFailure(() => {
    const runner = CLOUD_EDIT_RUNNERS[input.model];
    if (!runner) {
      throw new GenerationFailedError("편집을 지원하지 않는 모델입니다.");
    }
    return runner(input);
  });
}
