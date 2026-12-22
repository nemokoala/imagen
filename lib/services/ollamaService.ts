import { prisma } from "../prisma";
import { ApiError } from "@/lib/errors/AppError";
import {
  DEFAULT_OLLAMA_MODEL,
  REMOVAL_FALLBACK_RULE,
} from "@/constants/llm.constants";
import { imageSlotRule } from "./prompt/imageSlots";
import { parseEnhancedPrompt } from "./prompt/promptEnhancement";

export interface TranslateAndClassifyResult {
  prompt: string;
  categories: string[];
}

const getOllamaApiUrl = () =>
  process.env.OLLAMA_API_URL || "http://localhost:11434";

// 클라우드 작업의 제한 시간에 더해진다(jobTimeouts.test.ts).
export const OLLAMA_TIMEOUT_MS = 60_000;
export const OLLAMA_HEALTH_TIMEOUT_MS = 1_000;

export const ollamaService = {
  /**
   * DB에서 현재 사용 가능한 카테고리 slug 목록 조회
   */
  async getAvailableCategorySlugs(): Promise<string[]> {
    const categories = await prisma.category.findMany({
      select: { slug: true },
    });
    return categories.map((c) => c.slug);
  },

  async translateText(
    userPrompt: string,
    model = DEFAULT_OLLAMA_MODEL,
  ): Promise<string> {
    const systemPrompt = `
  You are an assistant that converts user natural language descriptions into concise, SDXL-ready prompts.
  
  Rules:
  - Extract subject, action, environment, style, lighting, mood, camera.
  - Use short, strong keywords (no long sentences).
  - Map style words (photo, anime, watercolor, cyberpunk, fantasy, etc.) into SDXL-friendly tokens.
  - Add quality boosters: highly detailed, sharp focus, well composed.
  - For humans: add realistic anatomy.
  - Never add artist names, brands, or celebrities.
  - Always respond in JSON format: { "prompt": "<final positive prompt text only>" }
  
  User input:
  ${userPrompt}
  `;

    // 먼저 헬스 체크 실행 (서버 다운 시 빠른 실패를 위함)
    await this.healthCheck();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

    try {
      const response = await fetch(`${getOllamaApiUrl()}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          prompt: systemPrompt,
          stream: false,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new ApiError("텍스트 번역에 실패했습니다.", response.status);
      }

      const data = await response.json();

      if (!data.response) {
        throw new ApiError("텍스트 번역 응답이 올바르지 않습니다.", 500);
      }

      // JSON 응답 파싱
      const jsonMatch = data.response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        // JSON이 없으면 원본 응답 반환
        return data.response;
      }

      try {
        const parsed = JSON.parse(jsonMatch[0]);
        return parsed.prompt || parsed.promt || userPrompt; // 'promt' 오타도 핸들링
      } catch (parseError) {
        console.error("Failed to parse AI response:", parseError);
        // 파싱 실패시 원본 프롬프트 반환
        return userPrompt;
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "AI 배포 서버 연결 중 오류가 발생했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },

  /**
   * 이미지 편집 지시문을 영어 명령문 한 줄로 정리합니다.
   * `translateText`는 SDXL용 키워드 나열을 만들기 때문에 편집 모델에는 쓸 수 없습니다.
   */
  async translateEditInstruction(
    userPrompt: string,
    model = DEFAULT_OLLAMA_MODEL,
    masked = false,
    imageCount = 1,
  ): Promise<string> {
    const systemPrompt = `
Rewrite the image editing instruction below as ONE short English imperative sentence for an image editing model.
${
  masked
    ? "The user painted a region of the image and the instruction applies only to that region."
    : "The instruction applies to the whole image."
}

Rules:
- Describe the desired RESULT, not the act of editing. Never use the words edit, select, selected, region, area, mask or painted.
- To delete, remove, erase or hide something, name what should be there instead. ${REMOVAL_FALLBACK_RULE}
- Keep whatever the user wants preserved. Do not invent new subjects, styles or quality keywords.
${imageSlotRule(imageCount)}
- Always respond in JSON format: { "instruction": "<final instruction only>" }

User input:
${userPrompt}
`;

    await this.healthCheck();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

    try {
      const response = await fetch(`${getOllamaApiUrl()}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, prompt: systemPrompt, stream: false }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new ApiError("편집 지시문 변환에 실패했습니다.", response.status);
      }

      const data = await response.json();
      // 모델이 JSON을 두 번 뱉는 경우가 있어 첫 객체만 비탐욕으로 집는다.
      const jsonMatch = data.response?.match(/\{[\s\S]*?\}/);
      if (!jsonMatch) return userPrompt;

      try {
        const parsed = JSON.parse(jsonMatch[0]);
        return typeof parsed.instruction === "string" &&
          parsed.instruction.trim()
          ? parsed.instruction.trim()
          : userPrompt;
      } catch (parseError) {
        console.error("Failed to parse AI edit instruction:", parseError);
        return userPrompt;
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "AI 배포 서버 연결 중 오류가 발생했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },

  /**
   * 보정 지시문(promptEnhancement의 build*)을 보내 보정 결과를 받습니다. 쓸 수 없는 응답이면 null을 돌려줍니다.
   * `format: "json"`으로 JSON만 내게 해 파싱 실패(= 원문으로 생성)를 줄입니다.
   */
  async enhance(
    instruction: string,
    model = DEFAULT_OLLAMA_MODEL,
  ): Promise<string | null> {
    // 먼저 헬스 체크 실행 (서버 다운 시 빠른 실패를 위함)
    await this.healthCheck();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

    try {
      const response = await fetch(`${getOllamaApiUrl()}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          prompt: instruction,
          stream: false,
          format: "json",
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new ApiError(
          "프롬프트 보정 요청에 실패했습니다.",
          response.status,
        );
      }

      // 본문을 다 읽을 때까지 시간 제한을 둔다. 헤더만 오고 본문이 멈추면 워커가 대기열 전체를 붙잡는다.
      const data = await response.json();
      return typeof data.response === "string"
        ? parseEnhancedPrompt(data.response)
        : null;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "AI 배포 서버 연결 중 오류가 발생했습니다.",
        500,
        undefined,
        { cause: error },
      );
    } finally {
      clearTimeout(timeoutId);
    }
  },

  /**
   * 프롬프트를 번역하고 카테고리도 함께 분류합니다.
   * 번역된 프롬프트와 추천 카테고리 slug 배열을 반환합니다.
   */
  async translateAndClassify(
    userPrompt: string,
    model = DEFAULT_OLLAMA_MODEL,
  ): Promise<TranslateAndClassifyResult> {
    // DB에서 카테고리 목록 동적 조회
    const availableCategories = await this.getAvailableCategorySlugs();

    const systemPrompt = `
You are an assistant that converts user natural language descriptions into concise, SDXL-ready prompts AND classifies them into categories.

Available categories (use slug values): ${availableCategories.join(", ")}

Rules for prompt:
- Extract subject, action, environment, style, lighting, mood, camera.
- Use short, strong keywords (no long sentences).
- Map style words (photo, anime, watercolor, cyberpunk, fantasy, etc.) into SDXL-friendly tokens.
- Add quality boosters: highly detailed, sharp focus, well composed.
- For humans: add realistic anatomy.
- Never add artist names, brands, or celebrities.

Rules for categories:
- Select 1-3 most relevant categories from the available list.
- Use the slug values (e.g., "landscape", "portrait", "animal").
- Only select categories that strongly match the content.

Always respond in JSON format:
{
  "prompt": "<final positive prompt text only>",
  "categories": ["<category_slug1>", "<category_slug2>"]
}

User input:
${userPrompt}
`;

    // 먼저 헬스 체크 실행 (서버 다운 시 빠른 실패를 위함)
    await this.healthCheck();

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), OLLAMA_TIMEOUT_MS);

    try {
      const response = await fetch(`${getOllamaApiUrl()}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          prompt: systemPrompt,
          stream: false,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new ApiError(
          "번역 및 분류 요청에 실패했습니다.",
          response.status,
        );
      }

      const data = await response.json();

      if (!data.response) {
        throw new ApiError("번역 및 분류 응답이 올바르지 않습니다.", 500);
      }

      // JSON 응답 파싱
      const jsonMatch = data.response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new ApiError("AI 응답에서 JSON을 찾을 수 없습니다.", 500);
      }

      try {
        const parsed = JSON.parse(jsonMatch[0]);

        // categories 유효성 검사 - 허용된 카테고리만 필터링
        const validCategories = (parsed.categories || []).filter(
          (cat: string) =>
            availableCategories.includes(cat.toLowerCase().trim()),
        );

        return {
          prompt: parsed.prompt || parsed.promt || userPrompt, // 'promt' 오타도 핸들링
          categories: validCategories.map((c: string) =>
            c.toLowerCase().trim(),
          ),
        };
      } catch (parseError) {
        console.error("Failed to parse AI response:", parseError);
        // 파싱 실패시 원본 프롬프트와 빈 카테고리 반환
        return {
          prompt: userPrompt,
          categories: [],
        };
      }
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error && error.name === "AbortError") {
        throw new ApiError("AI 배포 서버 응답 시간이 초과되었습니다.", 408);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "AI 배포 서버 연결 중 오류가 발생했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },

  async healthCheck(): Promise<boolean> {
    try {
      const response = await fetch(getOllamaApiUrl(), {
        signal: AbortSignal.timeout(OLLAMA_HEALTH_TIMEOUT_MS),
      });

      if (!response.ok) {
        throw new ApiError(
          "AI 서비스 상태 확인에 실패했습니다.",
          response.status,
        );
      }

      return response.ok;
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === "TimeoutError" || error.name === "AbortError")
      ) {
        throw new ApiError("AI 서비스 연결 시간이 초과되었습니다.", 408);
      }
      if (error instanceof ApiError) throw error;
      throw new ApiError(
        "AI 서비스 상태 확인 중 오류가 발생했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },
};
