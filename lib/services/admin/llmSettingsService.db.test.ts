import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { llmSettingsService } from "./llmSettingsService";

beforeEach(async () => {
  await prisma.llmSettings.deleteMany();
});

test("설정 행이 없으면 프롬프트 보정을 켠 채로 만든다", async () => {
  const settings = await llmSettingsService.getLlmSettings();

  expect(settings.promptEnhanceEnabled).toBe(true);
  expect(
    (await prisma.llmSettings.findUniqueOrThrow({ where: { id: 1 } }))
      .promptEnhanceEnabled,
  ).toBe(true);
});

test("관리자가 프롬프트 보정을 끄고 켤 수 있다", async () => {
  expect(
    (
      await llmSettingsService.updateLlmSettings({
        promptEnhanceEnabled: false,
      })
    ).promptEnhanceEnabled,
  ).toBe(false);
  expect(
    (await llmSettingsService.updateLlmSettings({ promptEnhanceEnabled: true }))
      .promptEnhanceEnabled,
  ).toBe(true);
});

test("불리언이 아니면 400으로 막고 값을 바꾸지 않는다", async () => {
  await llmSettingsService.updateLlmSettings({ promptEnhanceEnabled: false });

  const error = await llmSettingsService
    .updateLlmSettings({ promptEnhanceEnabled: "true" as unknown as boolean })
    .catch((reason: unknown) => reason);

  expect(error).toBeInstanceOf(ApiError);
  expect((error as ApiError).statusCode).toBe(400);
  expect((await llmSettingsService.getLlmSettings()).promptEnhanceEnabled).toBe(
    false,
  );
});
