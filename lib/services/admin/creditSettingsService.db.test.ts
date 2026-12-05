import { beforeEach, describe, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { DEFAULT_CREDIT_SETTINGS } from "@/constants/credit.constants";
import { Model } from "@/types/model.interfaces";
import { creditSettingsService } from "./creditSettingsService";

beforeEach(async () => {
  await prisma.creditSettings.deleteMany();
});

describe("creditSettingsService", () => {
  test("설정 행이 없으면 기본값으로 만든다", async () => {
    expect(await creditSettingsService.getCreditSettings()).toEqual(
      DEFAULT_CREDIT_SETTINGS,
    );
    expect(await prisma.creditSettings.count()).toBe(1);
  });

  test("바꾼 값만 저장한다", async () => {
    await creditSettingsService.getCreditSettings();

    const updated = await creditSettingsService.updateCreditSettings({
      dallE3: 30,
      qwenImage21Enabled: false,
    });

    expect(updated).toEqual({
      ...DEFAULT_CREDIT_SETTINGS,
      dallE3: 30,
      qwenImage21Enabled: false,
    });
  });

  test.each([
    [{ dallE3: -1 }, "INVALID_CREDIT_VALUE"],
    [{ dallE3: Number.NaN }, "INVALID_CREDIT_VALUE"],
    [{ dallE3: "30" }, "INVALID_CREDIT_VALUE"],
    [{ zImageEnabled: "false" }, "INVALID_ENABLED_VALUE"],
  ])("잘못된 값 %o는 저장하지 않는다", async (data, code) => {
    await creditSettingsService.getCreditSettings();

    await expect(
      creditSettingsService.updateCreditSettings(data as never),
    ).rejects.toMatchObject({ code, statusCode: 400 });
    expect(await creditSettingsService.getCreditSettings()).toEqual(
      DEFAULT_CREDIT_SETTINGS,
    );
  });

  test("꺼진 모델과 없는 모델을 막는다", async () => {
    await creditSettingsService.getCreditSettings();
    await creditSettingsService.updateCreditSettings({ zImageEnabled: false });

    await expect(
      creditSettingsService.assertModelEnabled(Model.Z_IMAGE),
    ).rejects.toMatchObject({ code: "MODEL_DISABLED", statusCode: 403 });
    await expect(
      creditSettingsService.assertModelEnabled("unknown-model"),
    ).rejects.toMatchObject({ code: "INVALID_MODEL", statusCode: 400 });
    await expect(
      creditSettingsService.assertModelEnabled(Model.DALL_E_3),
    ).resolves.toBeUndefined();
  });
});
