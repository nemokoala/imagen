import { ApiError } from "@/lib/errors/AppError";
import {
  DEFAULT_EDIT_MODEL,
  MAX_REFERENCE_IMAGES,
  isEditModel,
  isMaskEditModel,
  type EditModel,
} from "@/constants/model.constants";
import type { EditImageMime, EditUpload } from "./jobs/jobInputs";
import { imageSlotsOf } from "../prompt/imageSlots";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES: readonly EditImageMime[] = [
  "image/png",
  "image/jpeg",
  "image/webp",
];

/**
 * 편집 접수(POST /api/edit-image)의 입력 검사. 크레딧을 잡거나 입력을 저장하기 전에
 * 사용자가 고칠 수 있는 오류를 400으로 돌려준다.
 */
export const editRequestService = {
  /** 폼의 model 필드. 비어 있으면 예전 클라이언트처럼 Qwen으로 받는다. */
  parseModel(value: FormDataEntryValue | null): EditModel {
    if (value === null || value === "") return DEFAULT_EDIT_MODEL;
    if (typeof value !== "string" || !isEditModel(value)) {
      throw new ApiError(
        "편집을 지원하지 않는 모델입니다.",
        400,
        "UNSUPPORTED_EDIT_MODEL",
      );
    }
    return value;
  },

  /**
   * 마스크를 받지 않는 모델에 mask 필드가 오면 거절한다. 파일이 올바른지와 상관없이 필드가 있기만 해도 막는다.
   * 화면에서 숨기는 것만으로는 직접 보낸 요청을 막지 못하고, 마스크를 버리고 편집하면 칠하지 않은 곳까지 바뀐다.
   */
  assertMaskAllowed(model: EditModel, mask: FormDataEntryValue | null) {
    if (mask !== null && !isMaskEditModel(model)) {
      throw new ApiError(
        "이 모델은 칠한 곳만 편집하기를 지원하지 않습니다.",
        400,
        "MASK_NOT_SUPPORTED",
      );
    }
  },

  assertReferenceCount(count: number) {
    if (count > MAX_REFERENCE_IMAGES) {
      throw new ApiError(
        `참고 이미지는 최대 ${MAX_REFERENCE_IMAGES}장까지 사용할 수 있습니다.`,
        400,
        "TOO_MANY_REFERENCES",
      );
    }
  },

  /**
   * <image1>은 원본이므로 참고 이미지는 <image2>부터 번호가 붙는다.
   * 실행 시점이 아니라 접수할 때 막아야 크레딧을 잡기 전에 사용자가 고칠 수 있다.
   */
  assertImageSlots(prompt: string, referenceCount: number) {
    const missingSlot = imageSlotsOf(prompt).find(
      (slot) => slot > referenceCount + 1,
    );
    if (missingSlot !== undefined) {
      throw new ApiError(
        `<image${missingSlot}>를 사용하려면 참고 이미지를 ${missingSlot - 1}장 이상 추가해주세요.`,
        400,
        "MISSING_REFERENCE_IMAGE",
      );
    }
  },

  /** 폼의 이미지 필드를 읽는다. 선택 필드가 없으면 undefined다. */
  async readImage(
    value: FormDataEntryValue | null,
    required: boolean,
  ): Promise<EditUpload | undefined> {
    if (value === null && !required) return undefined;
    if (!(value instanceof File) || value.size === 0) {
      throw new ApiError("이미지 파일을 선택해주세요.", 400, "IMAGE_REQUIRED");
    }
    if (value.size > MAX_IMAGE_BYTES) {
      throw new ApiError(
        "이미지는 파일당 10MB 이하여야 합니다.",
        400,
        "IMAGE_TOO_LARGE",
      );
    }
    if (!ALLOWED_IMAGE_TYPES.includes(value.type as EditImageMime)) {
      throw new ApiError(
        "PNG, JPEG, WebP 이미지만 사용할 수 있습니다.",
        400,
        "INVALID_IMAGE_TYPE",
      );
    }
    return {
      data: Buffer.from(await value.arrayBuffer()),
      mimeType: value.type as EditImageMime,
    };
  },
};
