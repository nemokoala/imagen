import { beforeAll, describe, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { createUser, creditsOf } from "@/test/db/factories";
import { attendanceService } from "./attendanceService";

// 2026-12-07(월) 10:00 KST
const MONDAY_MORNING = new Date("2026-12-07T01:00:00.000Z");

describe("attendanceService.checkIn", () => {
  beforeAll(async () => {
    await attendanceService.updateSettings({
      enabled: true,
      rewardPerDay: 10,
      weeklyBonus: 50,
    });
  });

  test("같은 날 동시에 두 번 요청해도 한 번만 지급한다", async () => {
    const user = await createUser(0);

    const results = await Promise.all([
      attendanceService.checkIn(user.id, MONDAY_MORNING),
      attendanceService.checkIn(user.id, MONDAY_MORNING),
    ]);

    expect(results.filter((status) => status.claimedNow)).toHaveLength(1);

    const checkIns = await prisma.attendanceCheckIn.findMany({
      where: { userId: user.id },
    });
    expect(checkIns).toHaveLength(1);
    expect(await creditsOf(user.id)).toBe(10);
  });

  test("7번째 출석에 개근 보너스를 더해 지급한다", async () => {
    const user = await createUser(0);

    for (let day = 0; day < 7; day += 1) {
      const now = new Date(MONDAY_MORNING.getTime() + day * 24 * 60 * 60_000);
      const status = await attendanceService.checkIn(user.id, now);
      expect(status.rewardNow).toBe(day === 6 ? 60 : 10);
    }

    expect(await creditsOf(user.id)).toBe(10 * 6 + 60);
  });

  test("출석이 꺼져 있으면 지급하지 않는다", async () => {
    await attendanceService.updateSettings({ enabled: false });
    const user = await createUser(0);

    const status = await attendanceService.checkIn(user.id, MONDAY_MORNING);

    expect(status.claimedNow).toBe(false);
    expect(await creditsOf(user.id)).toBe(0);
    await attendanceService.updateSettings({ enabled: true });
  });
});
