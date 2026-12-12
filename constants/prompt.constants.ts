/**
 * 보정할 수 있는 프롬프트 길이 상한. 이보다 긴 프롬프트는 보정하지 않고 원문으로 생성한다.
 * 결과도 이 길이를 넘으면 쓰지 않는다. 상세 페이지 본문으로 보여 주기에도 충분히 길다.
 */
export const PROMPT_ENHANCE_MAX_LENGTH = 1000;

/** LLM에게 보정한 묘사를 이 글자 수 안으로 쓰라고 한다. Gemini 출력 토큰 한도 안에 JSON이 다 들어가게 한다. */
export const PROMPT_ENHANCE_TARGET_LENGTH = 400;

/** 생성 페이지 "프롬프트 보정" 체크박스의 마지막 선택을 기억하는 localStorage 키 */
export const PROMPT_ENHANCE_STORAGE_KEY = "generate.enhancePrompt";
