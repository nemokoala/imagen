import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { kstDayStart, toKstDateKey } from "@/lib/date/kst";
import { CLOUD_MODELS } from "@/constants/model.constants";
import {
  CLOUD_DAILY_LIMIT_MAX,
  MODEL_CREDIT_SETTINGS,
} from "@/constants/credit.constants";
import type { CloudLimitStatus } from "@/types/cloudLimit.interfaces";
import { imageJobService } from "../image/jobs/imageJobService";
import { creditSettingsService } from "./creditSettingsService";

/**
 * 클라우드 모델(외부 API) 하루 생성 한도. 값은 credit_settings에 두고, 사용량은 생성 요청(ImageJob)에서 센다.
 * 공개 크레딧 설정 API에는 내보내지 않는다. 접수할 때의 확인은 imageJobService가 같은 트랜잭션에서 한다.
 */
export const cloudLimitService = {
  async getStatus(): Promise<CloudLimitStatus> {
    // 설정 행이 없으면 기본값으로 만든다(한도 컬럼은 DB 기본값을 받는다).
    await creditSettingsService.getCreditSettings();
    const dateKey = toKstDateKey();
    const [row, usage] = await Promise.all([
      prisma.creditSettings.findUniqueOrThrow({
        where: { id: 1 },
        select: { cloudDailyLimit: true },
      }),
      imageJobService.cloudUsageSince(kstDayStart(dateKey)),
    ]);

    const byModel = CLOUD_MODELS.map((model) => ({
      model,
      label: MODEL_CREDIT_SETTINGS[model].label,
      count: usage[model] ?? 0,
    }));
    return {
      dailyLimit: row.cloudDailyLimit,
      dateKey,
      used: byModel.reduce((sum, item) => sum + item.count, 0),
      byModel,
    };
  },

  /** null이면 제한 없음, 0이면 클라우드 생성을 막는다. 바꾼 값은 다음 접수부터 적용된다. */
  async updateDailyLimit(value: unknown): Promise<CloudLimitStatus> {
    if (
      value !== null &&
      !(
        typeof value === "number" &&
        Number.isInteger(value) &&
        value >= 0 &&
        value <= CLOUD_DAILY_LIMIT_MAX
      )
    ) {
      throw new ApiError(
        `하루 한도는 0~${CLOUD_DAILY_LIMIT_MAX.toLocaleString()} 사이의 정수이거나 제한 없음이어야 합니다.`,
        400,
        "INVALID_CLOUD_DAILY_LIMIT",
      );
    }

    await creditSettingsService.getCreditSettings();
    await prisma.creditSettings.update({
      where: { id: 1 },
      data: { cloudDailyLimit: value },
    });
    return this.getStatus();
  },
};
