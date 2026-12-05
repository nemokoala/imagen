import { beforeEach, describe, expect, test } from "vitest";
import { ImageJobStatus } from "@/lib/generated/prisma";
import { kstDayStart, toKstDateKey } from "@/lib/date/kst";
import { CLOUD_DAILY_LIMIT_MAX } from "@/constants/credit.constants";
import { Model } from "@/types/model.interfaces";
import {
  createJobRow,
  createUser,
  resetImageJobState,
} from "@/test/db/factories";
import { cloudLimitService } from "./cloudLimitService";

beforeEach(async () => {
  await resetImageJobState();
});

describe("cloudLimitService", () => {
  test("기본 한도는 5이고 오늘 성공·진행 중인 클라우드 작업만 모델별로 센다", async () => {
    const user = await createUser(0);
    const today = { userId: user.id };
    await createJobRow({
      ...today,
      model: Model.DALL_E_3,
      status: ImageJobStatus.SUCCEEDED,
    });
    await createJobRow({
      ...today,
      model: Model.NANO_BANANA,
      status: ImageJobStatus.RUNNING,
    });
    // 세지 않는 것: 실패(환불됨), 로컬 모델, KST 어제
    await createJobRow({
      ...today,
      model: Model.DALL_E_3,
      status: ImageJobStatus.FAILED,
    });
    await createJobRow({ ...today, status: ImageJobStatus.SUCCEEDED });
    await createJobRow({
      ...today,
      model: Model.GOOGLE_IMAGEN,
      status: ImageJobStatus.SUCCEEDED,
      createdAt: new Date(kstDayStart(toKstDateKey()).getTime() - 1),
    });

    const status = await cloudLimitService.getStatus();

    expect(status.dailyLimit).toBe(5);
    expect(status.used).toBe(2);
    expect(
      Object.fromEntries(
        status.byModel.map((item) => [item.model, item.count]),
      ),
    ).toEqual({
      [Model.DALL_E_3]: 1,
      [Model.GOOGLE_IMAGEN]: 0,
      [Model.NANO_BANANA]: 1,
    });
  });

  test.each([0, 3, CLOUD_DAILY_LIMIT_MAX, null])(
    "한도 %s를 저장한다",
    async (value) => {
      const status = await cloudLimitService.updateDailyLimit(value);
      expect(status.dailyLimit).toBe(value);
    },
  );

  test.each([-1, 1.5, "3", CLOUD_DAILY_LIMIT_MAX + 1, undefined])(
    "잘못된 한도 %s는 거절한다",
    async (value) => {
      await expect(
        cloudLimitService.updateDailyLimit(value),
      ).rejects.toMatchObject({
        code: "INVALID_CLOUD_DAILY_LIMIT",
        statusCode: 400,
      });
      expect((await cloudLimitService.getStatus()).dailyLimit).toBe(5);
    },
  );
});
