import { createHash, randomUUID } from "node:crypto";
import { compare } from "bcryptjs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { mailService } from "@/lib/services/mail/mailService";
import { createJobRow, createUser } from "@/test/db/factories";
import { authService } from "./authService";
import { refreshTokenService } from "./refreshTokenService";

// 테스트 환경에는 메일 서버 설정이 없어 실제 발송은 500이 된다. 발송만 바꾸고 인증 토큰 생성은 그대로 돌린다.
vi.mock("@/lib/services/mail/mailService", () => ({
  mailService: { sendVerificationEmail: vi.fn(async () => {}) },
}));

const BASE_URL = "http://127.0.0.1:1";
const PASSWORD = "register-pass-1234";

type RegisterBody = Parameters<typeof authService.register>[0];

/** 가입 폼이 보내는 정상 값. 이메일 도메인(@example.test)으로 실제 DB에 새지 않았는지 알 수 있다. */
function signupFields() {
  const suffix = randomUUID().slice(0, 8);
  return {
    email: `signup-${suffix}@example.test`,
    nickname: `signup-${suffix}`,
    password: PASSWORD,
  };
}

/** 라우트는 요청 본문 JSON을 그대로 넘긴다. 타입 선언에 없는 필드도 실행 중에는 들어온다. */
function register(body: unknown) {
  return authService.register(body as RegisterBody, BASE_URL);
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("authService.register — 본문에 넣은 다른 필드", () => {
  test("권한·가입 방식·크레딧·카카오 ID·인증·탈퇴 값을 보내도 기본값으로 가입된다", async () => {
    const fields = signupFields();
    const now = new Date().toISOString();

    const result = await register({
      ...fields,
      role: "admin",
      provider: "kakao",
      credits: 999999,
      kakaoId: `kakao-${randomUUID()}`,
      emailVerified: true,
      emailVerifiedAt: now,
      fcmToken: "attacker-fcm-token",
      profileImageUrl: "https://attacker.example.test/pixel.png",
      deletedAt: now,
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: fields.email },
    });
    expect(user).toMatchObject({
      nickname: fields.nickname,
      role: "user",
      provider: "local",
      credits: 100,
      kakaoId: null,
      emailVerified: false,
      emailVerifiedAt: null,
      fcmToken: null,
      profileImageUrl: null,
      deletedAt: null,
    });
    expect(await compare(PASSWORD, user.password ?? "")).toBe(true);
    expect(result.user).toMatchObject({ id: user.id, role: "user" });

    // 인증 메일 흐름은 그대로다. 인증하기 전에는 로컬 계정으로 로그인할 수 없다.
    expect(
      await prisma.emailVerificationToken.count({ where: { userId: user.id } }),
    ).toBe(1);
    expect(mailService.sendVerificationEmail).toHaveBeenCalledOnce();
    expect(mailService.sendVerificationEmail).toHaveBeenCalledWith(
      expect.objectContaining({ to: fields.email }),
    );
  });

  test("관계 필드의 중첩 쓰기는 무시된다", async () => {
    const victim = await createUser();
    const victimJob = await createJobRow({ userId: victim.id });
    const plantedToken = `planted-${randomUUID()}`;
    const fields = signupFields();

    await register({
      ...fields,
      // 원문을 아는 리프레시 토큰을 심으면 이메일 인증 없이 세션을 얻는다.
      refreshTokens: {
        create: {
          tokenHash: createHash("sha256").update(plantedToken).digest("hex"),
          expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        },
      },
      // 다른 사용자에게 아무 문구의 알림을 만든다.
      triggeredNotifications: {
        create: { userId: victim.id, type: "LIKE", message: "가짜 공지" },
      },
      // 다른 사용자의 행을 새 계정 앞으로 옮긴다.
      imageJobs: { connect: [{ id: victimJob.id }] },
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: fields.email },
    });
    expect(
      await prisma.refreshToken.count({ where: { userId: user.id } }),
    ).toBe(0);
    expect(await refreshTokenService.findUserId(plantedToken)).toBeNull();
    expect(
      await prisma.notification.count({ where: { userId: victim.id } }),
    ).toBe(0);
    const job = await prisma.imageJob.findUniqueOrThrow({
      where: { id: victimJob.id },
    });
    expect(job.userId).toBe(victim.id);
  });
});

describe("authService.register — 문자열이 아닌 값", () => {
  // 배열 email은 정규식을, 길이가 6 이상인 배열 password는 길이 검사를 문자열처럼 통과한다.
  const cases: [
    string,
    (fields: ReturnType<typeof signupFields>) => unknown,
  ][] = [
    ["본문이 null", () => null],
    ["email이 배열", (f) => ({ ...f, email: [f.email] })],
    ["email이 null", (f) => ({ ...f, email: null })],
    ["password가 숫자", (f) => ({ ...f, password: 12345678 })],
    ["password가 배열", (f) => ({ ...f, password: [..."abcdefgh"] })],
    ["nickname이 숫자", (f) => ({ ...f, nickname: 1234 })],
    ["nickname이 객체", (f) => ({ ...f, nickname: { name: f.nickname } })],
  ];

  test.each(cases)("%s이면 400이고 계정을 만들지 않는다", async (_, build) => {
    const before = await prisma.user.count();

    const error = await register(build(signupFields())).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
    expect(await prisma.user.count()).toBe(before);
    expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
  });
});
