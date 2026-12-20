import type { LocalModel } from "@/constants/model.constants";
import { Model } from "@/types/model.interfaces";
import { imageGenerationService } from "../imageGenerationService";
import { qwenImageService } from "../qwenImageService";

// Qwen은 ComfyUI가 켜져 있어도 모델 파일이 없으면 못 쓰므로 모델 단위로 확인한다.
const HEALTH_CHECKS: Record<LocalModel, () => Promise<boolean>> = {
  [Model.Z_IMAGE]: () => imageGenerationService.comfyUIHealthCheck(),
  [Model.QWEN_IMAGE_21]: () => qwenImageService.qwenImage21HealthCheck(),
  [Model.STABLE_DIFFUSION_XL]: () => imageGenerationService.stableHealthCheck(),
};

interface HealthEntry {
  healthy: boolean;
  checkedAt: number;
}

// 워커(instrumentation)와 API 라우트는 번들이 달라 모듈 상태를 공유하지 못하므로 globalThis에 둔다.
const globalForHealth = globalThis as typeof globalThis & {
  __localModelHealth?: Map<LocalModel, HealthEntry>;
  __localModelHealthInflight?: Map<LocalModel, Promise<boolean>>;
};
const cache = (globalForHealth.__localModelHealth ??= new Map());
// 꺼진 서버는 제한 시간(SDXL 3초)까지 기다려야 답이 오므로, 그사이 들어온 요청은 같은 확인을 기다린다.
const inflight = (globalForHealth.__localModelHealthInflight ??= new Map());

function refresh(model: LocalModel): Promise<boolean> {
  const running = inflight.get(model);
  if (running) return running;

  const check = HEALTH_CHECKS[model]()
    .catch(() => false)
    .then((healthy) => {
      cache.set(model, { healthy, checkedAt: Date.now() });
      return healthy;
    })
    .finally(() => inflight.delete(model));
  inflight.set(model, check);
  return check;
}

/** maxAgeMs 안에 확인한 결과가 있으면 다시 묻지 않는다. */
export async function checkLocalModelHealth(
  model: LocalModel,
  maxAgeMs = 0,
): Promise<boolean> {
  const cached = cache.get(model);
  if (cached && Date.now() - cached.checkedAt <= maxAgeMs) {
    return cached.healthy;
  }
  return refresh(model);
}

/**
 * 화면 표시용. 확인한 적이 있으면 오래됐어도 바로 돌려주고, maxAgeMs가 지났으면 뒤에서 다시 확인한다.
 * 꺼진 서버의 제한 시간을 생성 화면이 기다리지 않게 하려는 것이다. 한참 만의 첫 방문은 지난 상태를 볼 수 있지만,
 * 로컬 모델은 꺼져 있어도 대기열로 고를 수 있고 접수·워커는 checkLocalModelHealth로 다시 확인하므로 표시만 늦다.
 */
export async function peekLocalModelHealth(
  model: LocalModel,
  maxAgeMs: number,
): Promise<boolean> {
  const cached = cache.get(model);
  if (!cached) return refresh(model);
  if (Date.now() - cached.checkedAt > maxAgeMs) void refresh(model);
  return cached.healthy;
}

export function getCachedLocalModelHealth(
  model: LocalModel,
): boolean | undefined {
  return cache.get(model)?.healthy;
}

export function markLocalModelUnavailable(model: LocalModel): void {
  cache.set(model, { healthy: false, checkedAt: Date.now() });
}
