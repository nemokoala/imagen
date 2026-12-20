import {
  EDIT_IMAGE_MAX_BYTES,
  EDIT_IMAGE_TYPES,
  LOCAL_IMAGE_URL_PREFIX,
} from "@/constants/image.constants";
import { isEditedImageModel } from "@/constants/model.constants";
import type { Image, ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";

/**
 * 이미지 상세가 생성 페이지로 이미지 번호를 넘기는 주소 파라미터.
 * remix는 그 이미지의 설정으로 새로 만들기("이 설정으로 만들기"), edit은 그 이미지를 편집 원본으로 쓰기("편집하기")다.
 */
export const REMIX_QUERY_PARAM = "remix";
export const EDIT_QUERY_PARAM = "edit";

export interface StartFromImage {
  kind: "remix" | "edit";
  imageId: number;
}

const GENERATION_MODELS: readonly string[] = Object.values(Model);

/**
 * 이 이미지의 설정으로 다시 만들 수 있는지.
 * 편집 결과는 프롬프트가 원본·참고 이미지(`<imageN>`)를 가리키는 편집 지시문이라 생성 프롬프트로 쓸 수 없고,
 * 입력 이미지도 되살릴 수 없어 뺀다. `editData`는 예전 편집기가 남긴 편집 결과다.
 */
export function isRemixable(
  image: Pick<Image, "prompt" | "model" | "editData">,
): boolean {
  return (
    image.prompt.trim().length > 0 &&
    !image.editData &&
    !isEditedImageModel(image.model)
  );
}

/**
 * 이 이미지를 편집 원본으로 쓸 수 있는지. 브라우저가 원본 파일을 받아 다시 올리므로 이 서버에 있는 이미지만 된다.
 * 편집 결과도 된다(이어서 편집하기).
 */
export function canEditImage(image: Pick<Image, "imageUrl">): boolean {
  return image.imageUrl.startsWith(LOCAL_IMAGE_URL_PREFIX);
}

/** 받은 파일을 편집 원본으로 올릴 수 있는지. 편집 접수(서버)가 거절하는 형식·크기를 미리 거른다. */
export function isUsableEditSource(file: Pick<Blob, "type" | "size">): boolean {
  return (
    (EDIT_IMAGE_TYPES as readonly string[]).includes(file.type) &&
    file.size > 0 &&
    file.size <= EDIT_IMAGE_MAX_BYTES
  );
}

export interface RemixForm {
  prompt: string;
  ratio: ImageRatio;
  categorySlugs: string[];
  /** 원래 모델을 지금 고를 수 있으면 그 모델. 아니면 null이고 생성 화면이 고른 기본 모델을 그대로 쓴다. */
  model: Model | null;
}

/**
 * 생성 폼에 채울 값. 다시 만들 수 없는 이미지면 null이다.
 * 프롬프트는 보정 결과(`enhancedPrompt`)가 아니라 원문을 쓴다. 보정 스위치가 켜져 있으면 보정을 두 번 거치게 된다.
 * 카테고리도 채워 두어, 생성할 때 카테고리 추천(LLM)을 다시 부르지 않게 한다.
 */
export function resolveRemixForm(
  image: Pick<Image, "prompt" | "model" | "ratio" | "editData" | "categories">,
  isModelSelectable: (model: Model) => boolean,
): RemixForm | null {
  if (!isRemixable(image)) return null;
  // 갤러리에는 지금 모델 목록에 없는 예전 이름도 남아 있다(모델 enum 도입 전 이름 등). 그때는 모델만 비운다.
  const knownModel = GENERATION_MODELS.includes(image.model)
    ? (image.model as Model)
    : null;
  return {
    prompt: image.prompt,
    ratio: image.ratio,
    categorySlugs: image.categories.map((category) => category.slug),
    model: knownModel && isModelSelectable(knownModel) ? knownModel : null,
  };
}

/** 양의 정수 문자열만 이미지 번호로 읽는다. */
function parseImageId(value: string | null): number | null {
  if (value === null || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

/**
 * 주소(`location.search`)에서 리믹스·편집할 이미지를 읽는다.
 * 상세 페이지는 둘 중 하나만 싣는다. 손으로 둘 다 넣었으면 한 가지만 하도록 remix를 쓴다.
 */
export function parseStartFromImage(search: string): StartFromImage | null {
  const params = new URLSearchParams(search);
  const remixId = parseImageId(params.get(REMIX_QUERY_PARAM));
  if (remixId !== null) return { kind: "remix", imageId: remixId };
  const editId = parseImageId(params.get(EDIT_QUERY_PARAM));
  if (editId !== null) return { kind: "edit", imageId: editId };
  return null;
}

/** 편집 원본을 받는 시간 제한. 같은 서버의 파일이라 보통 금방 끝나지만, 응답이 멈춰도 편집 폼이 계속 잠기지 않게 한다. */
export const EDIT_SOURCE_TIMEOUT_MS = 30_000;

/**
 * 갤러리 이미지 주소에서 편집 원본 파일을 받는다. 편집 폼은 파일을 받으므로(파일 선택·붙여넣기와 같은 길)
 * 서버 API를 바꾸지 않고 브라우저가 받아 다시 올린다. 쓸 수 없으면 오류를 던진다(문구는 화면이 정한다).
 * signal로 멈추면 AbortError, 시간 제한을 넘기면 TimeoutError로 끝난다.
 */
export async function fetchEditSource(
  imageUrl: string,
  {
    signal,
    timeoutMs = EDIT_SOURCE_TIMEOUT_MS,
  }: { signal?: AbortSignal; timeoutMs?: number } = {},
): Promise<File> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const response = await fetch(imageUrl, {
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) {
    throw new Error(`편집 원본을 받지 못했습니다(${response.status}).`);
  }
  const blob = await response.blob();
  if (!isUsableEditSource(blob)) {
    throw new Error("편집 원본으로 쓸 수 없는 형식이나 크기입니다.");
  }
  // 파일 이름은 경로의 마지막 조각이다. 쿼리가 붙어도 이름에 섞이지 않게 경로만 읽는다(기준 주소는 해석용).
  const name =
    new URL(imageUrl, "http://localhost").pathname.split("/").pop() || "image";
  return new File([blob], name, { type: blob.type });
}
