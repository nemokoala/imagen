import { prisma } from "@/lib/prisma";
import { askNoul } from "../geminiDecisionService";

// JEV에서 쓰던 값이다. 2026-12-20 표본 프롬프트 16개로 JEV와 비교했을 때 이 값에서 추천이 거의 같았다.
// 함께 보내는 질문 수(카테고리 수)가 바뀌면 점수가 조금 움직이므로, 카테고리를 크게 늘리면 다시 비교한다.
const MATCH_THRESHOLD = 0.5;

/**
 * Gemini 결정 모델로 카테고리를 추천한다.
 * 카테고리마다 예/아니오 질문을 하나씩 만들어 한 번에 보낸다. 실패하면 던지고, categoryService가 기존 LLM 추천으로 넘어간다.
 */
export const decisionCategoryService = {
  async suggestCategories(prompt: string): Promise<string[]> {
    const categories = await prisma.category.findMany({
      select: { name: true, slug: true },
    });
    if (categories.length === 0) return [];

    const scores = await askNoul(
      prompt,
      Object.fromEntries(
        categories.map((category, index) => [
          `category_${index}`,
          `Should an image generated from this prompt be tagged "${category.name}" (${category.slug})? Answer yes only when this category strongly matches the described subject or visual style. Do not assume details that are not in the prompt.`,
        ]),
      ),
    );

    return categories
      .map((category, index) => ({
        slug: category.slug,
        score: scores[`category_${index}`],
      }))
      .filter(({ score }) => score >= MATCH_THRESHOLD)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map(({ slug }) => slug);
  },
};
