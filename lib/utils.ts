import { ImageRatio } from "@/types/image.interfaces";
import {
  LOCAL_IMAGE_URL_PREFIX,
  THUMBNAIL_SUFFIX,
} from "@/constants/image.constants";
import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// 기본 설정은 text-caption을 색으로 판단해 뒤따르는 text-foreground와 합칠 때 지운다.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "micro",
        "card-label",
        "caption",
        "calendar",
        "note",
        "body",
        "detail-title",
        "hero-sm",
        "hero-md",
        "hero-lg",
      ],
      leading: ["hero", "hero-lg"],
      tracking: ["toast", "card", "eyebrow", "index"],
      radius: ["glyph", "check", "modal"],
      spacing: ["cell-inset"],
      shadow: ["sidebar-outline", "sidebar-hover", "toast"],
    },
  },
});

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

/**
 * 갤러리 카드용 썸네일 주소. 로컬에 저장한 생성 이미지만 썸네일이 있으므로 그 밖은 null이다.
 * 썸네일이 아직 없으면 /api/uploads가 처음 요청될 때 만든다.
 */
export function getThumbnailUrl(imageUrl: string): string | null {
  return imageUrl.startsWith(LOCAL_IMAGE_URL_PREFIX)
    ? imageUrl + THUMBNAIL_SUFFIX
    : null;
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
