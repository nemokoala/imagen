import { expect, test } from "vitest";
import { GEMINI_TIMEOUT_MS } from "../../geminiLlmService";
import {
  OLLAMA_HEALTH_TIMEOUT_MS,
  OLLAMA_TIMEOUT_MS,
} from "../../ollamaService";
import { CLOUD_MAX_RETRIES, CLOUD_TIMEOUT_MS } from "./cloudRunners";
import { STALE_RUNNING_MS } from "./imageJobWorker";

// 결과 저장, 재시도 사이의 대기, 서버가 느린 때를 위한 여유
const MARGIN_MS = 3 * 60_000;

test("클라우드 작업은 가장 오래 걸려도 응답 없음으로 정리되기 전에 끝난다", () => {
  // 실행 중인 클라우드 작업은 진행 메시지를 갱신하지 않는다. 이 합이 STALE_RUNNING_MS에 닿으면
  // recoverStale이 살아 있는 작업을 실패로 끝내 환불하고, 공급자 비용만 나간다.
  const enhance = Math.max(
    GEMINI_TIMEOUT_MS,
    OLLAMA_HEALTH_TIMEOUT_MS + OLLAMA_TIMEOUT_MS,
  );
  const generate = CLOUD_TIMEOUT_MS * (1 + CLOUD_MAX_RETRIES);
  // DALL-E는 생성이 끝난 뒤 결과 이미지를 따로 내려받는다.
  const download = CLOUD_TIMEOUT_MS;

  expect(enhance + generate + download + MARGIN_MS).toBeLessThanOrEqual(
    STALE_RUNNING_MS,
  );
});
