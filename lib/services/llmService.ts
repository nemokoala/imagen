import { prisma } from "../prisma";
import { ollamaService, TranslateAndClassifyResult } from "./ollamaService";
import { geminiLlmService } from "./geminiLlmService";
import {
  buildEditEnhanceInstruction,
  buildEnhanceInstruction,
} from "./prompt/promptEnhancement";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_LLM_PROVIDER,
  DEFAULT_OLLAMA_MODEL,
  LlmProvider,
  isValidLlmProvider,
} from "@/constants/llm.constants";

interface LlmConfig {
  provider: LlmProvider;
  geminiModel: string;
  ollamaModel: string;
  promptEnhanceEnabled: boolean;
  categoryEnabled: boolean;
}

/** 보정 지시문을 설정한 provider로 보낸다. 쓸 수 없는 응답이면 null이다. */
async function runEnhance(instruction: string): Promise<string | null> {
  const config = await getConfig();

  if (config.provider === "gemini") {
    return geminiLlmService.enhance(instruction, config.geminiModel);
  }

  return ollamaService.enhance(instruction, config.ollamaModel);
}

async function getConfig(): Promise<LlmConfig> {
  const settings = await prisma.llmSettings.findUnique({
    where: { id: 1 },
  });

  return {
    provider:
      settings?.provider && isValidLlmProvider(settings.provider)
        ? settings.provider
        : DEFAULT_LLM_PROVIDER,
    geminiModel: settings?.geminiModel || DEFAULT_GEMINI_MODEL,
    ollamaModel: settings?.ollamaModel || DEFAULT_OLLAMA_MODEL,
    promptEnhanceEnabled: settings?.promptEnhanceEnabled ?? true,
    categoryEnabled: settings?.categoryEnabled ?? true,
  };
}

export const llmService = {
  /**
   * 생성 프롬프트를 SDXL용 영어 키워드로 바꾼다. 로컬 모델(SDXL·Z-Image)은 영어가 아니면 품질이 크게 떨어져
   * 관리자 스위치 없이 늘 돈다(예전 translateEnabled는 쓰지 않는다). 실패하면 호출부가 원문으로 이어 간다.
   */
  async translateText(userPrompt: string): Promise<string> {
    const config = await getConfig();

    if (config.provider === "gemini") {
      return geminiLlmService.translateText(userPrompt, config.geminiModel);
    }

    return ollamaService.translateText(userPrompt, config.ollamaModel);
  },

  /**
   * 이미지 편집 지시문 전용 변환. 편집 모델은 키워드 나열이 아니라 명령문을 받아야 한다. 번역처럼 늘 돈다.
   * imageCount: 원본을 포함한 이미지 수. "2번 이미지"처럼 말로 쓴 이미지를 <image2>로 바꾸게 알려 준다.
   * 결과의 자리 표시 검사(hasValidImageSlots)는 호출부(localRunners)가 한다.
   */
  async translateEditInstruction(
    userPrompt: string,
    masked: boolean,
    imageCount: number,
  ): Promise<string> {
    const config = await getConfig();

    if (config.provider === "gemini") {
      return geminiLlmService.translateEditInstruction(
        userPrompt,
        config.geminiModel,
        masked,
        imageCount,
      );
    }

    return ollamaService.translateEditInstruction(
      userPrompt,
      config.ollamaModel,
      masked,
      imageCount,
    );
  },

  /**
   * 관리자가 프롬프트 보정을 허용했는지. 끄면 사용자가 폼에서 켜 두어도 보정하지 않는다.
   * 실행할 때(jobPromptEnhancer) 다시 보므로, 끄면 이미 접수한 작업에도 바로 적용된다.
   */
  async isPromptEnhanceEnabled(): Promise<boolean> {
    return (await getConfig()).promptEnhanceEnabled;
  },

  /**
   * 프롬프트를 더 구체적인 영어 묘사로 보정한다. 쓸 수 없는 응답이면 null이다.
   * 관리자 스위치는 호출부(jobPromptEnhancer)가 isPromptEnhanceEnabled로 먼저 본다.
   */
  async enhancePrompt(userPrompt: string): Promise<string | null> {
    return runEnhance(buildEnhanceInstruction(userPrompt));
  },

  /**
   * 편집 지시문을 더 구체적인 지시문으로 보정한다. 결과는 translateEditInstruction을 거쳐 편집 모델로 간다.
   * masked: 사용자가 칠한 영역에만 적용하는 편집인지.
   */
  async enhanceEditInstruction(
    userPrompt: string,
    masked: boolean,
  ): Promise<string | null> {
    return runEnhance(buildEditEnhanceInstruction(userPrompt, masked));
  },

  async translateAndClassify(
    userPrompt: string,
  ): Promise<TranslateAndClassifyResult> {
    const config = await getConfig();

    if (!config.categoryEnabled) {
      // 카테고리 추천이 꺼져 있으면 번역만 한다(번역은 늘 돈다).
      const translated =
        config.provider === "gemini"
          ? await geminiLlmService.translateText(userPrompt, config.geminiModel)
          : await ollamaService.translateText(userPrompt, config.ollamaModel);
      return { prompt: translated, categories: [] };
    }

    if (config.provider === "gemini") {
      return geminiLlmService.translateAndClassify(
        userPrompt,
        config.geminiModel,
      );
    }

    return ollamaService.translateAndClassify(userPrompt, config.ollamaModel);
  },

  async healthCheck(): Promise<boolean> {
    const config = await getConfig();

    if (config.provider === "gemini") {
      return geminiLlmService.healthCheck(config.geminiModel);
    }

    return ollamaService.healthCheck();
  },
};
