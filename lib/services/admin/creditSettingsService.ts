import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { Model } from "@/types/model.interfaces";
import {
  CREDIT_MODEL_ENABLED_KEYS,
  CREDIT_MODEL_KEYS,
  CreditSettingsShape,
  DEFAULT_CREDIT_SETTINGS,
  MODEL_CREDIT_SETTINGS,
} from "@/constants/credit.constants";

export type CreditSettings = CreditSettingsShape;

const toCreditSettings = (settings: CreditSettings): CreditSettings => ({
  dallE3: settings.dallE3,
  stableDiffusionXl: settings.stableDiffusionXl,
  googleImagen: settings.googleImagen,
  nanoBanana: settings.nanoBanana,
  zImage: settings.zImage,
  qwenImage21: settings.qwenImage21,
  dallE3Enabled: settings.dallE3Enabled,
  stableDiffusionXlEnabled: settings.stableDiffusionXlEnabled,
  googleImagenEnabled: settings.googleImagenEnabled,
  nanoBananaEnabled: settings.nanoBananaEnabled,
  zImageEnabled: settings.zImageEnabled,
  qwenImage21Enabled: settings.qwenImage21Enabled,
});

// Next 개발 서버에서는 라우트마다 Prisma 모듈 인스턴스가 따로 생길 수 있어
// `instanceof Prisma.PrismaClientKnownRequestError`가 false일 수 있으므로 코드 값으로 판별한다.
const isUniqueConstraintError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2002";

/**
 * 설정 행이 없으면 기본값으로 만든다. 첫 조회가 동시에 겹치면 둘 다 "없음"을 보고 만들려 하므로,
 * 먼저 만든 요청이 있으면 유니크 충돌(P2002) 뒤 그 행을 읽는다.
 */
async function createDefaultSettings() {
  try {
    return await prisma.creditSettings.create({
      data: { id: 1, ...DEFAULT_CREDIT_SETTINGS },
    });
  } catch (error) {
    if (!isUniqueConstraintError(error)) throw error;
    return prisma.creditSettings.findUniqueOrThrow({ where: { id: 1 } });
  }
}

export const creditSettingsService = {
  async getCreditSettings(): Promise<CreditSettings> {
    const settings =
      (await prisma.creditSettings.findUnique({ where: { id: 1 } })) ??
      (await createDefaultSettings());

    return toCreditSettings(settings);
  },

  async updateCreditSettings(
    data: Partial<CreditSettings>,
  ): Promise<CreditSettings> {
    const updateData: Partial<CreditSettings> = {};

    for (const field of CREDIT_MODEL_KEYS) {
      if (data[field] !== undefined) {
        if (
          typeof data[field] !== "number" ||
          !Number.isFinite(data[field]) ||
          data[field] < 0
        ) {
          throw new ApiError(
            `${field}는 0 이상의 숫자여야 합니다.`,
            400,
            "INVALID_CREDIT_VALUE",
          );
        }

        updateData[field] = data[field];
      }
    }

    for (const field of CREDIT_MODEL_ENABLED_KEYS) {
      if (data[field] !== undefined) {
        if (typeof data[field] !== "boolean") {
          throw new ApiError(
            `${field}는 boolean 값이어야 합니다.`,
            400,
            "INVALID_ENABLED_VALUE",
          );
        }

        updateData[field] = data[field];
      }
    }

    // 행이 없으면 기본값으로 먼저 만들고(동시 생성은 getCreditSettings가 처리한다) 바꾼 값만 갱신한다.
    await this.getCreditSettings();
    await prisma.creditSettings.update({
      where: { id: 1 },
      data: updateData,
    });

    return this.getCreditSettings();
  },

  async assertModelEnabled(model: Model | string): Promise<void> {
    const modelSetting = MODEL_CREDIT_SETTINGS[model as Model];

    if (!modelSetting) {
      throw new ApiError("지원하지 않는 모델입니다.", 400, "INVALID_MODEL");
    }

    const settings = await this.getCreditSettings();

    if (!settings[modelSetting.enabledKey]) {
      throw new ApiError(
        "현재 사용할 수 없는 모델입니다.",
        403,
        "MODEL_DISABLED",
      );
    }
  },
};
