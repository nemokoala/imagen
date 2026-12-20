import { ApiError } from "@/lib/errors/AppError";
import { rateLimiter, waitText } from "@/lib/rateLimit/rateLimiter";
import {
  CATEGORY_SUGGEST_PROMPT_MAX_CHARS,
  CATEGORY_SUGGEST_RATE_LIMITS,
} from "@/constants/category.constants";
import { prisma } from "../../prisma";
import { decisionCategoryService } from "./decisionCategoryService";

/**
 * 앞에서부터 max 글자(코드 포인트)를 자른다. 이모지를 반쪽으로 보내지 않는다.
 * 본문 크기 제한이 없어 프롬프트가 아주 클 수 있으므로, 전체를 배열로 만들지 않고 max 글자에서 멈춘다.
 */
function leadingChars(text: string, max: number): string {
  let end = 0;
  let count = 0;
  for (const char of text) {
    if (count === max) break;
    end += char.length;
    count += 1;
  }
  return text.slice(0, end);
}

export interface CategoryDto {
  id: number;
  name: string;
  slug: string;
}

export const categoryService = {
  /**
   * 모든 카테고리 조회
   */
  async getAllCategories(): Promise<CategoryDto[]> {
    const categories = await prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return categories;
  },

  /**
   * slug로 카테고리 조회
   */
  async getCategoryBySlug(slug: string): Promise<CategoryDto | null> {
    const category = await prisma.category.findUnique({
      where: { slug },
      select: {
        id: true,
        name: true,
        slug: true,
      },
    });

    return category;
  },

  /**
   * slug 배열로 카테고리 ID 배열 조회
   */
  async getCategoryIdsBySlugs(slugs: string[]): Promise<number[]> {
    const categories = await prisma.category.findMany({
      where: {
        slug: { in: slugs },
      },
      select: { id: true },
    });

    return categories.map((c) => c.id);
  },

  /**
   * 프롬프트 기반 카테고리 추천 (AI 분석)
   *
   * 요청마다 유료 Gemini(결정 모델·생성 모델)나 Ollama를 부르므로 사용자별 횟수를 세고, 프롬프트는 분류에 쓰는 앞부분만 보낸다.
   * prompt는 요청 본문 값이 그대로 들어오므로 unknown으로 받는다.
   */
  async suggestCategoriesFromPrompt(
    userId: number,
    prompt: unknown,
  ): Promise<string[]> {
    if (typeof prompt !== "string" || !prompt) {
      throw new ApiError("프롬프트가 필요합니다.", 400);
    }

    // 아래 try의 catch는 4xx를 400 "카테고리 추천에 실패했습니다."로 바꾸므로 횟수 제한은 그 밖에서 던진다.
    const limited = rateLimiter.consume(
      CATEGORY_SUGGEST_RATE_LIMITS.map((rule) => ({
        rule,
        key: `category-suggest:${userId}`,
      })),
    );
    if (!limited.ok) {
      throw new ApiError(
        `카테고리 추천 요청이 너무 많습니다. ${waitText(limited.retryAfterMs)} 후 다시 시도해주세요.`,
        429,
        "TOO_MANY_REQUESTS",
      );
    }

    // 긴 프롬프트도 정상 입력이라 막지 않는다.
    const classifyText = leadingChars(
      prompt,
      CATEGORY_SUGGEST_PROMPT_MAX_CHARS,
    );

    try {
      const settings = await prisma.llmSettings.findUnique({
        where: { id: 1 },
        select: { categoryEnabled: true },
      });
      if (settings?.categoryEnabled === false) return [];

      if (process.env.GEMINI_API_KEY) {
        try {
          return await decisionCategoryService.suggestCategories(classifyText);
        } catch (error) {
          console.error(
            "Gemini 결정 모델 카테고리 추천 실패, 기존 LLM으로 재시도:",
            error,
          );
        }
      }

      const { llmService } = await import("../llmService");
      const result = await llmService.translateAndClassify(classifyText);
      return result.categories;
    } catch (error) {
      // Ollama·Gemini의 시간 초과(408)·요청 한도(429)는 지금처럼 400으로 알린다. 이 문구는 서비스가 만든 것이라 붙여도 된다.
      if (error instanceof ApiError && error.statusCode < 500) {
        throw new ApiError(
          `카테고리 추천에 실패했습니다. ${error.message}`,
          400,
        );
      }
      // AI 서버 연결 실패(500)·설정 조회 실패 같은 서버 오류는 500으로 Sentry에 보내고 원래 오류는 cause로 담는다.
      // 원래 오류의 메시지는 입력값을 담을 수 있어 응답·Discord로 나가는 문구에 붙이지 않는다.
      throw new ApiError("카테고리 추천에 실패했습니다.", 500, undefined, {
        cause: error,
      });
    }
  },
};
