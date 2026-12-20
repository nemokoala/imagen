// 생성형 호출(generateContent)과 다른 전용 엔드포인트다. 결정 모델은 이 주소로만 부를 수 있다.
const DECISIONS_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/decisions";
// 2026-12 기준 Preview다. 쓰는 곳마다 실패했을 때의 처리(대체 추천, 503)를 둔다.
export const DECISION_MODEL = "gemini-decision-2";
const DEFAULT_TIMEOUT_MS = 8000;

interface DecisionsResponse {
  answers?: Record<string, { type?: string; noul?: unknown }>;
  prompt_feedback?: { block_reason?: string };
}

/**
 * Gemini가 입력 자체를 평가하지 않고 막았다(prompt_feedback.block_reason). 이때는 답이 비어 온다.
 * 오류 응답과 구분해야 선정성 필터가 "필터를 쓸 수 없음"이 아니라 차단으로 처리할 수 있다.
 */
export class DecisionInputBlockedError extends Error {
  constructor(readonly blockReason: string) {
    super(`Gemini가 입력을 평가하지 않았습니다 (${blockReason})`);
    this.name = "DecisionInputBlockedError";
  }
}

/**
 * Gemini 결정 모델에 예/아니오(noul) 질문을 한 번에 보내고, 질문 ID마다 "예"일 확률(0~1)을 돌려준다.
 * 입력은 요청당 한 번만 과금되고 출력 토큰은 없다. 질문은 서로를 보지 못하고 각각 평가된다.
 * geminiLlmService의 프로세스 요청 한도(GEMINI_REQUEST_LIMIT)를 쓰지 않는다. 쓰는 곳마다 사용자별 제한이나
 * 대상 모델 제한이 따로 있고, 함께 세면 번역·보정이 쓸 한도를 먼저 써 버린다.
 *
 * 키가 없거나, 오류 응답이거나, 질문 하나라도 답이 없거나 범위를 벗어나면 던진다.
 */
export async function askNoul(
  input: string,
  questions: Record<string, string>,
): Promise<Record<string, number>> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY가 설정되지 않았습니다.");
  }

  const response = await fetch(DECISIONS_API_URL, {
    method: "POST",
    headers: {
      // 키는 주소(?key=)가 아니라 헤더로 보낸다. 주소는 오류·로그에 찍힐 수 있다.
      "x-goog-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: DECISION_MODEL,
      input,
      questions: Object.fromEntries(
        Object.entries(questions).map(([id, instructions]) => [
          id,
          { type: "noul", instructions },
        ]),
      ),
    }),
    signal: AbortSignal.timeout(DEFAULT_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Gemini Decisions API 요청 실패 (${response.status})`);
  }

  const result = (await response.json()) as DecisionsResponse;
  const blockReason = result.prompt_feedback?.block_reason;
  if (blockReason) {
    throw new DecisionInputBlockedError(blockReason);
  }

  return Object.fromEntries(
    Object.keys(questions).map((id) => {
      const answer = result.answers?.[id];
      const noul = answer?.noul;
      if (
        answer?.type !== "noul" ||
        typeof noul !== "number" ||
        !Number.isFinite(noul) ||
        noul < 0 ||
        noul > 1
      ) {
        throw new Error("Gemini Decisions 응답이 올바르지 않습니다.");
      }
      return [id, noul];
    }),
  );
}
