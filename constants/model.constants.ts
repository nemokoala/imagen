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

// 이미지 편집 탭에서 고를 수 있는 모델. 앞의 것이 기본값이다(model 필드 없는 예전 요청은 Qwen으로 받는다).
// Qwen은 로컬 대기열로, Nano Banana는 클라우드 생성처럼 접수 즉시 실행한다.
export const EDIT_MODELS = [Model.QWEN_IMAGE_21, Model.NANO_BANANA] as const;
export type EditModel = (typeof EDIT_MODELS)[number];
export const DEFAULT_EDIT_MODEL: EditModel = EDIT_MODELS[0];

export const isEditModel = (model: string): model is EditModel =>
  (EDIT_MODELS as readonly string[]).includes(model);

// 마스크(칠한 곳만 편집)를 받는 편집 모델. Qwen은 전용 마스크 워크플로가 있고,
// Nano Banana는 마스크 입력이 없어 화면에서 숨기고 서버도 거절한다.
export const MASK_EDIT_MODELS: ReadonlySet<EditModel> = new Set([
  Model.QWEN_IMAGE_21,
]);

export const isMaskEditModel = (model: string): boolean =>
  isEditModel(model) && MASK_EDIT_MODELS.has(model);

// 갤러리(GeneratedImage.model)에 저장하는 편집 결과의 모델 이름. 생성 모델 이름과 구분해
// 프롬프트가 편집 지시문인 이미지를 알아본다. 작업(ImageJob.model)은 편집 모델 이름(nano-banana 등) 그대로다.
export const QWEN_EDIT_IMAGE_MODEL = "Qwen-Image-2.1-Edit";
export const NANO_BANANA_EDIT_IMAGE_MODEL = "nano-banana-edit";
const EDIT_IMAGE_MODELS: readonly string[] = [
  QWEN_EDIT_IMAGE_MODEL,
  NANO_BANANA_EDIT_IMAGE_MODEL,
];

export const isEditedImageModel = (model: string): boolean =>
  EDIT_IMAGE_MODELS.includes(model);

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
  // 저장하는 크기는 결과 이미지에서 읽는다(cloudRunners). 아래 값은 gemini-nano-banana-2.1에서 받은 크기이고(2026-12-09),
  // gemini-nano-banana-3은 9:16이 756x1344였다(2026-12-14). 비율 목록 확인 용도로만 남긴다.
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
 * 편집에 넣을 수 있는 참고 이미지 최대 장수(<image2>부터). 편집 모델이 모두 같은 값을 쓴다.
 * Qwen의 TextEncodeQwenImage21 노드는 image_16까지 받지만 한 장마다 시퀀스가 길어져
 * VRAM과 생성 시간이 늘어난다. 늘리려면 이 값만 올리면 된다.
 */
export const MAX_REFERENCE_IMAGES = 3;
