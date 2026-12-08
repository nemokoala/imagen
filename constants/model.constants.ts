import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";

// 선정성 검사 API는 NSFW 생성이 가능한 모델에만 사용합니다.
// 현재는 Qwen만 해당하며, 모델이 추가되면 이 목록을 갱신합니다.
export const NSFW_CAPABLE_MODELS: ReadonlySet<Model> = new Set([
  Model.QWEN_IMAGE_21,
]);

// 집 AI 서버에서 도는 모델. 서버가 꺼져 있어도 대기열에 접수한다.
export const LOCAL_MODELS = [
  Model.STABLE_DIFFUSION_XL,
  Model.Z_IMAGE,
  Model.QWEN_IMAGE_21,
] as const;
export type LocalModel = (typeof LOCAL_MODELS)[number];

export const isLocalModel = (model: string): model is LocalModel =>
  (LOCAL_MODELS as readonly string[]).includes(model);

// 클라우드 모델: 집 AI 서버(로컬 모델)가 아니라 외부 API(OpenAI·Google)로 생성한다.
// 생성 요청으로 기록하지만 대기열에 세우지 않고 바로 실행한다.
export const CLOUD_MODELS = [
  Model.DALL_E_3,
  Model.GOOGLE_IMAGEN,
  Model.NANO_BANANA,
] as const;
export type CloudModel = (typeof CLOUD_MODELS)[number];

export const isCloudModel = (model: string): model is CloudModel =>
  (CLOUD_MODELS as readonly string[]).includes(model);

interface RatioResolution {
  width: number;
  height: number;
  size: string;
}

interface ModelRatioConfig {
  supportedRatios: ImageRatio[];
  resolutions: Partial<Record<ImageRatio, RatioResolution>>;
  /** Google Imagen 등 aspectRatio 문자열을 직접 사용하는 경우 */
  aspectRatioMap?: Partial<Record<ImageRatio, string>>;
}

export const MODEL_RATIO_CONFIG: Record<Model, ModelRatioConfig> = {
  [Model.DALL_E_3]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: {
        width: 1024,
        height: 1792,
        size: "1024x1792",
      },
      [ImageRatio.RATIO_16_9]: {
        width: 1792,
        height: 1024,
        size: "1792x1024",
      },
    },
  },
  [Model.STABLE_DIFFUSION_XL]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: { width: 768, height: 1344, size: "768x1344" },
      [ImageRatio.RATIO_16_9]: { width: 1344, height: 768, size: "1344x768" },
    },
  },
  [Model.GOOGLE_IMAGEN]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: {
        width: 1024,
        height: 1792,
        size: "1024x1792",
      },
      [ImageRatio.RATIO_16_9]: {
        width: 1792,
        height: 1024,
        size: "1792x1024",
      },
    },
    aspectRatioMap: {
      [ImageRatio.RATIO_1_1]: "1:1",
      [ImageRatio.RATIO_9_16]: "9:16",
      [ImageRatio.RATIO_16_9]: "16:9",
    },
  },
  [Model.Z_IMAGE]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: { width: 720, height: 1280, size: "720x1280" },
      [ImageRatio.RATIO_16_9]: { width: 1280, height: 720, size: "1280x720" },
    },
  },
  [Model.QWEN_IMAGE_21]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: { width: 768, height: 1376, size: "768x1376" },
      [ImageRatio.RATIO_16_9]: { width: 1376, height: 768, size: "1376x768" },
    },
  },
  // 해상도는 gemini-nano-banana-2.1에 imageConfig.aspectRatio를 넣어 실제로 받은 크기다(2026-12-09 확인).
  [Model.NANO_BANANA]: {
    supportedRatios: [
      ImageRatio.RATIO_1_1,
      ImageRatio.RATIO_9_16,
      ImageRatio.RATIO_16_9,
    ],
    resolutions: {
      [ImageRatio.RATIO_1_1]: { width: 1024, height: 1024, size: "1024x1024" },
      [ImageRatio.RATIO_9_16]: { width: 768, height: 1376, size: "768x1376" },
      [ImageRatio.RATIO_16_9]: { width: 1376, height: 768, size: "1376x768" },
    },
    aspectRatioMap: {
      [ImageRatio.RATIO_1_1]: "1:1",
      [ImageRatio.RATIO_9_16]: "9:16",
      [ImageRatio.RATIO_16_9]: "16:9",
    },
  },
};

/** 모델+ratio에 맞는 해상도 반환 (없으면 1024x1024 기본값) */
export function getResolution(
  model: Model,
  ratio: ImageRatio,
): RatioResolution {
  return (
    MODEL_RATIO_CONFIG[model]?.resolutions[ratio] ?? {
      width: 1024,
      height: 1024,
      size: "1024x1024",
    }
  );
}

/** 모델이 해당 ratio를 지원하는지 확인 */
export function isSupportedRatio(model: Model, ratio: ImageRatio): boolean {
  return MODEL_RATIO_CONFIG[model]?.supportedRatios.includes(ratio) ?? false;
}

/**
 * Qwen 편집에 넣을 수 있는 참고 이미지 최대 장수(<image2>부터).
 * TextEncodeQwenImage21 노드는 image_16까지 받지만 한 장마다 시퀀스가 길어져
 * VRAM과 생성 시간이 늘어난다. 늘리려면 이 값만 올리면 된다.
 */
export const MAX_REFERENCE_IMAGES = 3;
