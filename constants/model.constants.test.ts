import { describe, expect, test } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  DEFAULT_CREDIT_SETTINGS,
  MODEL_CREDIT_SETTINGS,
} from "./credit.constants";
import {
  DEFAULT_EDIT_MODEL,
  EDIT_MODELS,
  MODEL_RATIO_CONFIG,
  getResolution,
  isCloudModel,
  isEditModel,
  isLocalModel,
  isMaskEditModel,
  isSupportedRatio,
} from "./model.constants";

// 모델을 추가할 때 빠뜨리기 쉬운 목록들이 서로 맞는지 확인한다.
const ALL_MODELS = Object.values(Model);

describe("모델 목록", () => {
  test.each(ALL_MODELS)("%s는 로컬·클라우드 중 정확히 하나다", (model) => {
    expect(isLocalModel(model) !== isCloudModel(model)).toBe(true);
  });

  test("모르는 모델은 어느 쪽도 아니다", () => {
    expect(isLocalModel("unknown")).toBe(false);
    expect(isCloudModel("unknown")).toBe(false);
  });

  test.each(ALL_MODELS)("%s의 크레딧 설정이 있다", (model) => {
    const setting = MODEL_CREDIT_SETTINGS[model];
    expect(setting.model).toBe(model);
    expect(DEFAULT_CREDIT_SETTINGS[setting.creditKey]).toBeGreaterThan(0);
    expect(DEFAULT_CREDIT_SETTINGS[setting.enabledKey]).toBe(true);
  });

  test.each(ALL_MODELS)("%s가 지원하는 비율마다 해상도가 있다", (model) => {
    const { supportedRatios } = MODEL_RATIO_CONFIG[model];
    expect(supportedRatios.length).toBeGreaterThan(0);
    for (const ratio of supportedRatios) {
      const { width, height, size } = getResolution(model, ratio);
      expect(size).toBe(`${width}x${height}`);
    }
  });
});

describe("getResolution / isSupportedRatio", () => {
  test("지원하지 않는 비율은 1024x1024로 둔다", () => {
    // 지금은 모든 모델이 세 비율을 다 지원하므로 목록에 없는 값으로 확인한다.
    const unsupported = "4:3" as ImageRatio;
    expect(isSupportedRatio(Model.NANO_BANANA, unsupported)).toBe(false);
    expect(getResolution(Model.NANO_BANANA, unsupported)).toEqual({
      width: 1024,
      height: 1024,
      size: "1024x1024",
    });
  });

  test("세로 비율은 세로가 길다", () => {
    const { width, height } = getResolution(
      Model.QWEN_IMAGE_21,
      ImageRatio.RATIO_9_16,
    );
    expect(height).toBeGreaterThan(width);
  });
});

describe("편집 모델", () => {
  test("편집 탭에서는 Qwen과 Nano Banana를 고를 수 있다", () => {
    expect([...EDIT_MODELS].sort()).toEqual(
      [Model.QWEN_IMAGE_21, Model.NANO_BANANA].sort(),
    );
    expect(isEditModel(Model.QWEN_IMAGE_21)).toBe(true);
    expect(isEditModel(Model.NANO_BANANA)).toBe(true);
  });

  test.each([
    Model.DALL_E_3,
    Model.GOOGLE_IMAGEN,
    Model.Z_IMAGE,
    Model.STABLE_DIFFUSION_XL,
    "unknown",
  ])("%s는 편집할 수 없다", (model) => {
    expect(isEditModel(model)).toBe(false);
    expect(isMaskEditModel(model)).toBe(false);
  });

  test("model 없이 온 예전 요청은 Qwen으로 받는다", () => {
    expect(DEFAULT_EDIT_MODEL).toBe(Model.QWEN_IMAGE_21);
  });

  test("칠한 곳만 편집은 Qwen만 된다", () => {
    expect(isMaskEditModel(Model.QWEN_IMAGE_21)).toBe(true);
    expect(isMaskEditModel(Model.NANO_BANANA)).toBe(false);
  });
});
