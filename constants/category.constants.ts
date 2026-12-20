const MINUTE_MS = 60_000;

/**
 * 카테고리 추천(POST /api/categories/suggest)의 사용자별 횟수 제한. 요청마다 유료 Gemini(결정 모델·생성 모델)나 Ollama를 부른다.
 * 화면은 생성 버튼(카테고리를 고르지 않았을 때 한 번)과 추천 프롬프트 클릭 때마다 부른다. 입력할 때마다 부르지는 않는다.
 * 추천 프롬프트를 연달아 눌러 보는 정도는 걸리지 않게 두고, 계속 두드리는 호출만 막는다.
 * 메모리(rateLimiter)에 세므로 재시작하면 비워진다.
 */
export const CATEGORY_SUGGEST_RATE_LIMITS = [
  { max: 20, windowMs: MINUTE_MS },
  { max: 200, windowMs: 60 * MINUTE_MS },
] as const;

/**
 * 분류에 쓰는 프롬프트 앞부분의 글자 수. 이보다 긴 프롬프트도 정상 입력이라 막지 않고 앞부분만 LLM에 보낸다.
 * 주제·화풍은 보통 앞에 오므로 분류에는 이 정도면 충분하다.
 */
export const CATEGORY_SUGGEST_PROMPT_MAX_CHARS = 1000;
