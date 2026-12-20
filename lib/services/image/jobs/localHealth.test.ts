import { beforeEach, describe, expect, test, vi } from "vitest";
import { Model } from "@/types/model.interfaces";

const sdxlCheck = vi.hoisted(() => vi.fn<() => Promise<boolean>>());

vi.mock("../imageGenerationService", () => ({
  imageGenerationService: {
    stableHealthCheck: sdxlCheck,
    comfyUIHealthCheck: vi.fn(),
  },
}));
vi.mock("../qwenImageService", () => ({
  qwenImageService: { qwenImage21HealthCheck: vi.fn() },
}));

const SDXL = Model.STABLE_DIFFUSION_XL;
const MAX_AGE_MS = 10_000;

/** 꺼진 서버처럼 직접 끝내기 전까지 답하지 않는 확인 */
function pendingCheck() {
  let resolve!: (healthy: boolean) => void;
  sdxlCheck.mockImplementationOnce(
    () => new Promise<boolean>((r) => (resolve = r)),
  );
  return (healthy: boolean) => resolve(healthy);
}

/** 프라미스가 지금 끝나 있는지 본다 */
async function isSettled(promise: Promise<unknown>) {
  const marker = Symbol();
  return (await Promise.race([promise, Promise.resolve(marker)])) !== marker;
}

async function loadHealth() {
  vi.resetModules();
  const g = globalThis as Record<string, unknown>;
  delete g.__localModelHealth;
  delete g.__localModelHealthInflight;
  return import("./localHealth");
}

beforeEach(() => {
  sdxlCheck.mockReset();
  vi.useRealTimers();
});

describe("peekLocalModelHealth", () => {
  test("확인한 적이 없으면 첫 확인을 기다린다", async () => {
    const { peekLocalModelHealth } = await loadHealth();
    const finish = pendingCheck();

    const result = peekLocalModelHealth(SDXL, MAX_AGE_MS);
    expect(await isSettled(result)).toBe(false);

    finish(false);
    await expect(result).resolves.toBe(false);
  });

  test("오래된 결과는 꺼진 서버의 확인을 기다리지 않고 바로 돌려준다", async () => {
    vi.useFakeTimers();
    const { peekLocalModelHealth, checkLocalModelHealth } = await loadHealth();
    sdxlCheck.mockResolvedValueOnce(true);
    await checkLocalModelHealth(SDXL);

    vi.advanceTimersByTime(MAX_AGE_MS + 1);
    const finish = pendingCheck();

    const result = peekLocalModelHealth(SDXL, MAX_AGE_MS);
    expect(await isSettled(result)).toBe(true);
    await expect(result).resolves.toBe(true);
    expect(sdxlCheck).toHaveBeenCalledTimes(2);

    // 뒤에서 끝난 확인이 다음 응답에 실린다.
    finish(false);
    await vi.waitFor(() =>
      expect(peekLocalModelHealth(SDXL, MAX_AGE_MS)).resolves.toBe(false),
    );
  });

  test("maxAgeMs 안의 결과면 다시 확인하지 않는다", async () => {
    const { peekLocalModelHealth, checkLocalModelHealth } = await loadHealth();
    sdxlCheck.mockResolvedValueOnce(true);
    await checkLocalModelHealth(SDXL);

    await expect(peekLocalModelHealth(SDXL, MAX_AGE_MS)).resolves.toBe(true);
    expect(sdxlCheck).toHaveBeenCalledTimes(1);
  });

  test("여러 요청이 오래된 결과를 읽어도 서버에는 한 번만 묻는다", async () => {
    vi.useFakeTimers();
    const { peekLocalModelHealth, checkLocalModelHealth } = await loadHealth();
    sdxlCheck.mockResolvedValueOnce(true);
    await checkLocalModelHealth(SDXL);
    vi.advanceTimersByTime(MAX_AGE_MS + 1);
    const finish = pendingCheck();

    await Promise.all(
      Array.from({ length: 5 }, () => peekLocalModelHealth(SDXL, MAX_AGE_MS)),
    );
    expect(sdxlCheck).toHaveBeenCalledTimes(2);
    finish(true);
  });
});

describe("checkLocalModelHealth", () => {
  test("워커·접수 경로는 오래된 결과 대신 새 확인을 기다린다", async () => {
    vi.useFakeTimers();
    const { checkLocalModelHealth } = await loadHealth();
    sdxlCheck.mockResolvedValueOnce(true);
    await checkLocalModelHealth(SDXL);
    vi.advanceTimersByTime(1);
    const finish = pendingCheck();

    const result = checkLocalModelHealth(SDXL, 0);
    expect(await isSettled(result)).toBe(false);

    finish(false);
    await expect(result).resolves.toBe(false);
  });

  test("확인이 오류를 던지면 꺼진 것으로 본다", async () => {
    const { checkLocalModelHealth } = await loadHealth();
    sdxlCheck.mockRejectedValueOnce(new Error("연결 거부"));

    await expect(checkLocalModelHealth(SDXL)).resolves.toBe(false);
  });
});
