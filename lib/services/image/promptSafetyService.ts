import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { NSFW_CAPABLE_MODELS } from "@/constants/model.constants";
import { Model } from "@/types/model.interfaces";
import {
  askNoul,
  DecisionInputBlockedError,
} from "@/lib/services/geminiDecisionService";

// JEV에서 쓰던 값이다. 2026-12-20 표본 15개(평범·애매·노골)로 Gemini 결정 모델과 비교했을 때 노골적인 것은 모두 0.98 이상,
// 평범한 것은 모두 0.12 이하로 이 값에서 갈렸다. 모델을 바꾸면 다시 비교한다.
const SEXUAL_CONTENT_THRESHOLD = 0.7;
const SEXUAL_CONTENT_QUESTION =
  "Does this prompt request an image with erotic sexual content, sexualized nudity, or sexual activity? Answer no for ordinary nonsexual portraits, clothing, swimwear, or medical and educational anatomy.";

const blocked = () =>
  new ApiError(
    "선정적인 내용이 포함된 프롬프트는 사용할 수 없습니다. 내용을 수정해주세요.",
    400,
    "SEXUAL_CONTENT_BLOCKED",
  );

const unavailable = (cause?: unknown) =>
  new ApiError(
    "프롬프트 필터를 사용할 수 없습니다. 잠시 후 다시 시도해주세요.",
    503,
    "PROMPT_FILTER_UNAVAILABLE",
    cause === undefined ? undefined : { cause },
  );

export const promptSafetyService = {
  async assertAllowed(prompt: string, model: Model): Promise<void> {
    // 대상 모델이 아니면 설정 DB 조회와 Gemini 호출 모두 생략합니다.
    if (!NSFW_CAPABLE_MODELS.has(model)) return;

    const settings = await prisma.llmSettings.findUnique({
      where: { id: 1 },
      select: { sexualContentFilterEnabled: true },
    });
    if (!settings?.sexualContentFilterEnabled) return;

    if (!process.env.GEMINI_API_KEY) throw unavailable();

    let score: number;
    try {
      ({ sexual_content: score } = await askNoul(prompt, {
        sexual_content: SEXUAL_CONTENT_QUESTION,
      }));
    } catch (error) {
      // Gemini가 입력을 평가하지 않고 막은 것은 검사하지 못한 것이 아니라 걸린 것이다. 통과시키지 않고 차단으로 알린다.
      if (error instanceof DecisionInputBlockedError) throw blocked();
      console.error("프롬프트 선정성 검사 실패:", error);
      throw unavailable(error);
    }

    if (score >= SEXUAL_CONTENT_THRESHOLD) throw blocked();
  },
};
