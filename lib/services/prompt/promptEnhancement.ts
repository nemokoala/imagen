import {
  PROMPT_ENHANCE_MAX_LENGTH,
  PROMPT_ENHANCE_TARGET_LENGTH,
} from "@/constants/prompt.constants";

/**
 * 생성 프롬프트 보정 지시문. Gemini·Ollama가 같은 지시문을 쓴다.
 *
 * 결과는 입력 언어와 상관없이 영어 묘사로 받는다. 이미지 모델은 영어를 가장 잘 따르고, 번역을 거치지 않는
 * 모델(Qwen 생성, 클라우드 모델)에도 그대로 가기 때문이다. 상세 페이지에는 원래 프롬프트가 제목으로,
 * 이 묘사가 본문으로 실려 두 언어가 함께 보인다. 로컬 모델용 SDXL 키워드 변환은 이 묘사를 받아
 * 번역 단계(llmService.translateText)가 따로 한다.
 */
export function buildEnhanceInstruction(userPrompt: string): string {
  return `You improve prompts for an AI image generator.
Rewrite the user's prompt below into ONE richer, more specific image description.
Rules:
- Always write in English. If the user's prompt is in another language, translate its meaning faithfully.
- Keep the user's subject, intent and every detail they gave. Never drop or contradict them.
- Add concrete visual details only where they help: appearance, setting or background, composition or camera angle, lighting, color palette, mood, and an art style if the user did not choose one.
- Write one flowing description, not a keyword list or hashtags. At most ${PROMPT_ENHANCE_TARGET_LENGTH} characters.
- Do not add text, captions, logos, watermarks, artist names, brands or real people.
- Do not add sexual, violent or gory content the user did not ask for.
- Answer with the description only, no explanations.
JSON: {"prompt":"..."}

User prompt:
${userPrompt}`;
}

/**
 * 편집 지시문 보정 지시문. 생성과 달리 결과도 지시문이다.
 *
 * LLM은 원본 이미지를 볼 수 없으므로 요청한 변경만 구체적으로 만들고, 이미지 내용을 추측하거나
 * 다른 변경을 더하지 않게 한다. 대체할 것을 말하지 않은 제거 요청에 새 내용을 지어내면 엉뚱한
 * 결과가 나오므로 제거로 둔다(영어 변환 단계의 REMOVAL_FALLBACK_RULE이 그 뒤를 맡는다).
 * 생성과 같은 이유로 결과는 영어로 받는다. 그 뒤 편집 지시문 변환(llmService.translateEditInstruction)을
 * 거쳐 편집 모델로 간다.
 */
export function buildEditEnhanceInstruction(
  userPrompt: string,
  masked: boolean,
): string {
  return `You improve instructions for an AI image editing model. The model edits an existing image that you cannot see.
Rewrite the user's edit instruction below into ONE clearer, more specific edit instruction.
${
  masked
    ? "The user painted a region of the image and the instruction applies only to that region."
    : "The instruction applies to the whole image."
}
Rules:
- Always write in English. If the user's instruction is in another language, translate its meaning faithfully.
- Keep it an instruction for the requested change. Keep every detail the user gave and whatever they want preserved.
- Make only the requested change more specific, such as its color, material, shape, lighting or style, so it blends naturally with the rest of the image. Do not add other changes.
- Do not guess or describe what is in the image beyond what the user said.
- If the user asks to delete, remove or erase something without saying what should replace it, keep it a plain removal. Do not invent a replacement.
- Keep every <image1>, <image2> or other <imageN> placeholder exactly as written.
- Do not add text, logos, watermarks, artist names, brands or real people.
- Do not add sexual, violent or gory content the user did not ask for.
- At most ${PROMPT_ENHANCE_TARGET_LENGTH} characters. Answer with the instruction only, no explanations.
JSON: {"prompt":"..."}

User instruction:
${userPrompt}`;
}

/** 응답에서 JSON 객체 후보를 넓은 것부터 꺼낸다. 모델이 JSON 앞뒤에 말을 붙이거나 객체를 두 번 뱉는 경우가 있다. */
function jsonCandidates(text: string): string[] {
  const trimmed = text.trim();
  const greedy = trimmed.match(/\{[\s\S]*\}/)?.[0];
  const lazy = trimmed.match(/\{[\s\S]*?\}/)?.[0];
  return [trimmed, greedy, lazy].filter(
    (candidate): candidate is string => typeof candidate === "string",
  );
}

/**
 * LLM 응답에서 보정한 묘사를 꺼낸다. 쓸 수 없는 응답이면 null이고, 호출부는 원문으로 생성한다.
 *
 * 번역(translateText)은 JSON이 없으면 응답 전체를 프롬프트로 쓰지만, 보정 결과는 상세 페이지에 공개되므로
 * 모델의 설명문이나 사과문이 본문으로 나가지 않게 형식이 맞을 때만 받는다.
 */
export function parseEnhancedPrompt(responseText: string): string | null {
  for (const candidate of jsonCandidates(responseText)) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(candidate);
    } catch {
      continue;
    }
    const prompt =
      typeof parsed === "object" && parsed !== null
        ? (parsed as { prompt?: unknown }).prompt
        : undefined;
    if (typeof prompt !== "string") continue;

    const enhanced = prompt.trim();
    if (!enhanced || enhanced.length > PROMPT_ENHANCE_MAX_LENGTH) return null;
    return enhanced;
  }
  return null;
}

/** 공백만 다른 결과는 같은 프롬프트로 본다. 바뀐 것이 없으면 보정 결과로 남기지 않는다. */
export function isSamePrompt(a: string, b: string): boolean {
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ");
  return normalize(a) === normalize(b);
}

const imageSlotsOf = (text: string): string[] =>
  [...new Set(text.match(/<image\d+>/g) ?? [])].sort();

/**
 * 보정 결과가 원문의 <imageN> 자리 표시를 그대로 가졌는지 본다. 편집 모델은 이 자리 표시로
 * 원본·참고 이미지를 가리키므로, 빠지거나 없던 번호가 생기면 다른 이미지를 고친다.
 * 접수할 때 원문의 번호만 참고 이미지 수와 맞춰 보았으므로 보정 결과는 원문과 같아야 한다.
 */
export function keepsImageSlots(original: string, enhanced: string): boolean {
  const before = imageSlotsOf(original);
  const after = imageSlotsOf(enhanced);
  return (
    before.length === after.length &&
    before.every((slot, index) => slot === after[index])
  );
}
