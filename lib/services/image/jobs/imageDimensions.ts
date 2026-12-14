import sharp from "sharp";
import { ImageRatio } from "@/types/image.interfaces";
import { GenerationFailedError } from "./localServer";

/**
 * 편집 결과는 원본 비율을 그대로 따른다(자르지 않는다). ratio는 갤러리 비율 필터용 분류라서
 * 1:1·9:16·16:9 중 가장 가까운 값을 넣고, 실제 모양은 size에 둔다. 화면 틀은 size로 잡는다.
 */
export function closestRatio(width: number, height: number): ImageRatio {
  const ratio = width / height;
  return (Object.values(ImageRatio) as ImageRatio[]).reduce((best, current) => {
    const [w, h] = current.split(":").map(Number);
    const [bestW, bestH] = best.split(":").map(Number);
    return Math.abs(ratio - w / h) < Math.abs(ratio - bestW / bestH)
      ? current
      : best;
  }, ImageRatio.RATIO_1_1);
}

/**
 * Gemini 이미지 모델이 imageConfig.aspectRatio로 받는 값(@google/genai ImageConfig 타입 주석의 목록).
 * Nano Banana 편집은 출력 비율을 원본에 맞추려고 이 중 원본에 가장 가까운 값을 명시한다.
 * 참고 이미지 비율이 원본과 다를 때 공급자 기본값이 어느 이미지를 따를지 믿지 않기 위해서다.
 */
export const GEMINI_ASPECT_RATIOS = [
  "1:1",
  "2:3",
  "3:2",
  "3:4",
  "4:3",
  "9:16",
  "16:9",
  "21:9",
] as const;

/** 가로/세로 비를 로그 거리로 비교한다. 1:2와 2:1처럼 세로·가로가 뒤집힌 차이를 같은 크기로 본다. */
export function closestGeminiAspectRatio(
  width: number,
  height: number,
): (typeof GEMINI_ASPECT_RATIOS)[number] {
  const target = Math.log(width / height);
  const distance = (value: string) => {
    const [w, h] = value.split(":").map(Number);
    return Math.abs(Math.log(w / h) - target);
  };
  return GEMINI_ASPECT_RATIOS.reduce((best, current) =>
    distance(current) < distance(best) ? current : best,
  );
}

/**
 * 이미지 내용에서 화면에 보이는 크기를 읽는다. PNG가 아닐 수 있는 공급자 결과·사용자 업로드에 쓴다.
 * EXIF 회전을 반영한 크기(autoOrient)를 쓴다. 화면(createImageBitmap)도 회전을 반영해 원본 모양을 그리기 때문이다.
 */
export async function readImageSize(
  image: Buffer,
): Promise<{ width: number; height: number }> {
  let size: { width: number; height: number };
  try {
    size = (await sharp(image).metadata()).autoOrient;
  } catch (error) {
    throw new GenerationFailedError("이미지 크기를 읽지 못했습니다.", {
      cause: error,
    });
  }
  if (!(size.width > 0 && size.height > 0)) {
    throw new GenerationFailedError("이미지 크기를 읽지 못했습니다.");
  }
  return { width: size.width, height: size.height };
}
