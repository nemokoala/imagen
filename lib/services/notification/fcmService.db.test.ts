import { randomUUID } from "node:crypto";
import { describe, expect, test } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { createUser } from "@/test/db/factories";
import { fcmService } from "./fcmService";

/** 테스트마다 다른 접두사. 공용 테스트 DB의 다른 행과 겹치지 않게 필터도 이 접두사로 좁힌다. */
const tokenPrefix = () => `fcm-test-${randomUUID()}-`;

async function userWithToken(fcmToken: string | null) {
  const user = await createUser();
  return prisma.user.update({ where: { id: user.id }, data: { fcmToken } });
}

const tokenOf = async (userId: number) =>
  (
    await prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { fcmToken: true },
    })
  ).fcmToken;

// 라우트는 요청 본문 JSON의 token을 그대로 넘긴다. 타입 선언과 달리 문자열이 아닐 수 있다.
const update = (userId: number, token: unknown) =>
  fcmService.updateFCMToken(userId, token as string);

describe("fcmService.updateFCMToken — 정상 토큰", () => {
  test("같은 토큰을 쓰던 다른 계정에서 빼고 내 계정에 저장한다", async () => {
    const token = `${tokenPrefix()}shared`;
    const previousOwner = await userWithToken(token);
    const me = await userWithToken(null);

    await update(me.id, token);

    expect(await tokenOf(previousOwner.id)).toBeNull();
    expect(await tokenOf(me.id)).toBe(token);
  });

  test("컬럼 길이(191자)까지는 저장한다", async () => {
    const prefix = tokenPrefix();
    const token = prefix + "x".repeat(191 - prefix.length);
    const me = await userWithToken(null);

    await update(me.id, token);

    expect(await tokenOf(me.id)).toBe(token);
  });
});

describe("fcmService.updateFCMToken — 문자열이 아닌 토큰", () => {
  test("필터 객체를 넘기면 400이고 다른 사용자들의 토큰은 그대로다", async () => {
    const prefix = tokenPrefix();
    const alice = await userWithToken(`${prefix}alice`);
    const bob = await userWithToken(`${prefix}bob`);
    const me = await userWithToken(null);

    const error = await update(me.id, { startsWith: prefix }).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
    expect(await tokenOf(alice.id)).toBe(`${prefix}alice`);
    expect(await tokenOf(bob.id)).toBe(`${prefix}bob`);
    expect(await tokenOf(me.id)).toBeNull();
  });

  test.each([
    ["빈 문자열", ""],
    ["숫자", 12345],
    ["배열", ["token"]],
    ["null", null],
    ["192자 문자열", "x".repeat(192)],
  ])("%s이면 400이고 저장하지 않는다", async (_, token) => {
    const me = await userWithToken(null);

    const error = await update(me.id, token).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
    expect(await tokenOf(me.id)).toBeNull();
  });
});
