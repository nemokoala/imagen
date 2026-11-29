import { ImageRatio } from "@/types/image.interfaces";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function downloadImage(imageUrl: string, prompt?: string) {
  const link = document.createElement("a");
  link.href = imageUrl;
  // prompt가 있으면 파일명에 포함 (안전한 파일명으로 변환)
  const safePrompt = prompt
    ? prompt
        .slice(0, 50)
        .replace(/[^a-z0-9가-힣]/gi, "-")
        .replace(/-+/g, "-")
    : "ai-generated-image";
  link.download = `${safePrompt}-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * 이미지의 실제 크기 문자열("864x1216", "1024×1024")에서 가로/세로 비율을 구한다.
 * 요청 비율(ratio)과 실제 크기는 다를 수 있다(Qwen 편집 결과는 원본 크기를 따른다).
 * 화면 틀은 이 값으로 잡아야 빈 띠가 생기지 않는다. 읽지 못하면 fallback을 돌려준다.
 */
export function parseAspectRatio(
  size: string | null | undefined,
  fallback = 1,
): number {
  const match = size?.match(/(\d+)\s*[x×]\s*(\d+)/i);
  if (match) {
    const w = parseInt(match[1]);
    const h = parseInt(match[2]);
    if (w > 0 && h > 0) return w / h;
  }
  return fallback;
}

export function getRatio(ratio: ImageRatio) {
  switch (ratio) {
    case ImageRatio.RATIO_1_1:
      return "aspect-square";
    case ImageRatio.RATIO_9_16:
      return "aspect-[9/16]";
    case ImageRatio.RATIO_16_9:
      return "aspect-[16/9]";
    default:
      return "aspect-square";
  }
}
