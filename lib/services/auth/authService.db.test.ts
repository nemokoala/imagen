import { createHash, randomUUID } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { mailService } from "@/lib/services/mail/mailService";
import {
  createJobRow,
  createUser,
  REQUIRED_CONSENT,
} from "@/test/db/factories";
import { browsers } from "@/test/fakeBrowser";
import {
  SOCIAL_SIGNUP_COOKIE,
  REFRESH_TOKEN_COOKIE,
  TRUSTED_BROWSER_COOKIE,
} from "@/constants/auth.constants";
import { LEGAL_VERSION } from "@/constants/legal.constants";
import { kakaoPlaceholderEmail } from "@/lib/user/email";
import { creditService } from "@/lib/services/credit/creditService";
import { authService, type SocialProfile } from "./authService";
import { socialSignupService } from "./socialSignupService";
import { refreshTokenService } from "./refreshTokenService";

// 테스트 환경에는 메일 서버 설정이 없어 실제 발송은 500이 된다. 발송만 바꾸고 인증 토큰 생성은 그대로 돌린다.
vi.mock("@/lib/services/mail/mailService", () => ({
  mailService: { sendVerificationEmail: vi.fn(async () => {}) },
}));

// 로그인·갱신이 구운 쿠키가 같은 브라우저의 다음 요청에 실리게, next/headers를 가짜 브라우저로 바꾼다.
vi.mock("next/headers", async () => {
  const { browsers } = await import("@/test/fakeBrowser");
  return { cookies: () => browsers.cookies() };
});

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
    consent: REQUIRED_CONSENT,
  };
}

/** 라우트는 요청 본문 JSON을 그대로 넘긴다. 타입 선언에 없는 필드도 실행 중에는 들어온다. */
function register(body: unknown, ip: string | null = null) {
  return authService.register(body as RegisterBody, BASE_URL, ip);
}

beforeEach(() => {
  vi.clearAllMocks();
  browsers.open();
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

const LOGIN_PASSWORD = "login-pass-1234";

/** 비밀번호가 있는 로컬 계정. 해시 비용을 낮춰 테스트를 빠르게 한다. */
async function createLocalUser({
  emailVerified = true,
  email,
}: { emailVerified?: boolean; email?: string } = {}) {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: email ?? `login-${suffix}@example.test`,
      nickname: `login-${suffix}`,
      password: await hash(LOGIN_PASSWORD, 4),
      emailVerified,
    },
  });
}

const unknownEmail = () => `nobody-${randomUUID().slice(0, 8)}@example.test`;

// IP 제한은 메모리에 있어 같은 파일의 테스트끼리 이어진다. 테스트마다 다른 공개 주소(문서용 대역)를 쓴다.
let lastIpSuffix = 0;
const freshIp = () => `203.0.113.${(lastIpSuffix += 1)}`;

const login = (email: string, password: string, ip: string | null) =>
  authService.login(email, password, { ip, userAgent: "vitest" });

const TOO_MANY = { statusCode: 429, code: "TOO_MANY_ATTEMPTS" };
const INVALID_CREDENTIALS = { statusCode: 400, code: "INVALID_CREDENTIALS" };

describe("authService.login — 실패 응답", () => {
  test("없는 이메일과 틀린 비밀번호는 같은 응답이다", async () => {
    const user = await createLocalUser();

    const shapeOfFailure = (attempt: Promise<unknown>) =>
      attempt.then(
        () => "성공했다",
        (e: ApiError) => ({
          statusCode: e.statusCode,
          code: e.code,
          message: e.message,
        }),
      );

    const noAccount = await shapeOfFailure(
      login(unknownEmail(), LOGIN_PASSWORD, null),
    );
    const wrongPassword = await shapeOfFailure(
      login(user.email, "wrong-password", null),
    );

    expect(noAccount).toEqual(wrongPassword);
    expect(wrongPassword).toEqual({
      ...INVALID_CREDENTIALS,
      message: "이메일 또는 비밀번호가 올바르지 않습니다.",
    });
  });

  test("맞는 비밀번호면 로그인된다", async () => {
    const user = await createLocalUser();

    await expect(
      login(user.email, LOGIN_PASSWORD, freshIp()),
    ).resolves.toMatchObject({ id: user.id });
  });
});

describe("authService.login — IP 제한", () => {
  test("한 IP에서 15분 안에 20번 실패하면 21번째는 맞는 비밀번호여도 429다", async () => {
    const user = await createLocalUser();
    const ip = freshIp();
    for (let i = 0; i < 20; i += 1) {
      await expect(login(unknownEmail(), "x", ip)).rejects.toMatchObject(
        INVALID_CREDENTIALS,
      );
    }

    await expect(login(user.email, LOGIN_PASSWORD, ip)).rejects.toMatchObject(
      TOO_MANY,
    );
    await expect(
      login(user.email, LOGIN_PASSWORD, freshIp()),
    ).resolves.toMatchObject({ id: user.id });
  });

  // 프록시가 IP를 넘기지 않으면 모든 요청이 같은 주소로 보인다. 그 주소로 세면 한 사람이 전체를 막는다.
  test("IP를 모르면 IP 제한을 건너뛴다", async () => {
    for (let i = 0; i < 21; i += 1) {
      await expect(login(unknownEmail(), "x", null)).rejects.toMatchObject(
        INVALID_CREDENTIALS,
      );
    }
  });

  test("성공한 로그인은 IP 실패 횟수에서 빠진다", async () => {
    const user = await createLocalUser();
    const ip = freshIp();
    for (let i = 0; i < 19; i += 1) {
      await expect(login(unknownEmail(), "x", ip)).rejects.toMatchObject(
        INVALID_CREDENTIALS,
      );
    }

    await expect(login(user.email, LOGIN_PASSWORD, ip)).resolves.toMatchObject({
      id: user.id,
    });
    // 성공이 빠졌으므로 실패 20번째다. 빠지지 않았다면 여기서 429다.
    await expect(login(unknownEmail(), "x", ip)).rejects.toMatchObject(
      INVALID_CREDENTIALS,
    );
    await expect(login(unknownEmail(), "x", ip)).rejects.toMatchObject(
      TOO_MANY,
    );
  });
});

// 요구: 이메일만 아는 사람이 남긴 실패가, 이 계정으로 로그인했던 브라우저의 로그인을 막지 않는다.
describe("authService.login — 계정 잠금과 로그인했던 브라우저", () => {
  const WRONG = "wrong-password";

  /** 지금 브라우저에서 5번 틀려 이 브라우저의 로그인을 잠근다. */
  async function lockFromThisBrowser(email: string) {
    for (let i = 0; i < 5; i += 1) {
      await expect(login(email, WRONG, null)).rejects.toMatchObject(
        INVALID_CREDENTIALS,
      );
    }
    await expect(login(email, LOGIN_PASSWORD, null)).rejects.toMatchObject(
      TOO_MANY,
    );
  }

  test("처음 보는 브라우저에서 5번 틀려 잠겨도, 전에 로그인했던 브라우저에서는 로그아웃한 뒤에도 맞는 비밀번호로 로그인된다", async () => {
    const user = await createLocalUser();
    const home = browsers.open();
    await login(user.email, LOGIN_PASSWORD, null);
    await authService.logout();

    browsers.open();
    await lockFromThisBrowser(user.email);

    browsers.use(home);
    await expect(
      login(user.email, LOGIN_PASSWORD, null),
    ).resolves.toMatchObject({ id: user.id });
  });

  test("로그인했던 브라우저에서 맞혀도 처음 보는 브라우저의 잠금은 풀리지 않는다", async () => {
    const user = await createLocalUser();
    const home = browsers.open();
    await login(user.email, LOGIN_PASSWORD, null);

    const stranger = browsers.open();
    await lockFromThisBrowser(user.email);

    browsers.use(home);
    await expect(
      login(user.email, LOGIN_PASSWORD, null),
    ).resolves.toMatchObject({ id: user.id });

    browsers.use(stranger);
    await expect(login(user.email, LOGIN_PASSWORD, null)).rejects.toMatchObject(
      TOO_MANY,
    );
  });

  test("로그아웃하면 로그인 쿠키만 지우고 로그인했던 브라우저라는 쿠키는 남긴다", async () => {
    const user = await createLocalUser();
    const home = browsers.open();
    await login(user.email, LOGIN_PASSWORD, null);

    await authService.logout();

    expect([...home.jar.keys()]).toEqual([TRUSTED_BROWSER_COOKIE]);
  });

  // 신뢰 쿠키가 생기기 전에 로그인해 리프레시 토큰 쿠키만 가진 세션이다(배포 시점에 로그인해 있던 사용자).
  test.each([
    ["갱신 API", (token: string) => authService.refreshAccessToken(token)],
    [
      "이미지 API의 서버 쪽 갱신",
      async () =>
        authService.tryGetUserFromCookieOrRefresh(
          (await browsers.cookies()) as unknown as Parameters<
            typeof authService.tryGetUserFromCookieOrRefresh
          >[0],
        ),
    ],
  ] as const)(
    "토큰을 갱신한 브라우저는 로그아웃한 뒤에도 로그인했던 브라우저로 센다(%s)",
    async (_, refresh) => {
      const user = await createLocalUser();
      const home = browsers.open();
      const { token } = await refreshTokenService.issue(user.id);
      (await browsers.cookies()).set(REFRESH_TOKEN_COOKIE, token);

      await refresh(token);
      await authService.logout();

      browsers.open();
      await lockFromThisBrowser(user.email);

      browsers.use(home);
      await expect(
        login(user.email, LOGIN_PASSWORD, null),
      ).resolves.toMatchObject({ id: user.id });
    },
  );
});

describe("authService.resendVerificationEmail — 발송 제한", () => {
  const resend = (email: string, ip: string | null = null) =>
    authService.resendVerificationEmail(email, BASE_URL, ip);

  test("같은 계정에 바로 다시 요청하면 429이고 메일은 한 번만 보낸다", async () => {
    const user = await createLocalUser({ emailVerified: false });

    await expect(resend(user.email)).resolves.toEqual({ email: user.email });
    await expect(resend(user.email)).rejects.toMatchObject(TOO_MANY);

    expect(mailService.sendVerificationEmail).toHaveBeenCalledOnce();
  });

  test("동시에 여러 번 눌러도 메일은 한 번만 보낸다", async () => {
    const user = await createLocalUser({ emailVerified: false });

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => resend(user.email)),
    );

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    for (const r of results.filter((r) => r.status === "rejected")) {
      expect(r.reason).toMatchObject(TOO_MANY);
    }
    expect(mailService.sendVerificationEmail).toHaveBeenCalledOnce();
  });

  test("한 IP에서 1시간에 10번 요청하면 11번째는 429다", async () => {
    const ip = freshIp();
    for (let i = 0; i < 10; i += 1) {
      await expect(resend(unknownEmail(), ip)).rejects.toMatchObject({
        code: "USER_NOT_FOUND",
      });
    }

    const user = await createLocalUser({ emailVerified: false });
    await expect(resend(user.email, ip)).rejects.toMatchObject(TOO_MANY);
    expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
  });
});

describe("authService.register — IP 제한", () => {
  const DUPLICATE_EMAIL = { statusCode: 409 };

  /** 이미 가입된 이메일로 가입을 시도한다. 409로 가입 여부를 묻는 요청이다. */
  async function probeTaken(email: string, ip: string | null, times: number) {
    for (let i = 0; i < times; i += 1) {
      await expect(
        register({ ...signupFields(), email }, ip),
      ).rejects.toMatchObject(DUPLICATE_EMAIL);
    }
  }

  test("한 IP에서 1시간에 10번 가입하면 11번째는 429이고 계정도 메일도 만들지 않는다", async () => {
    const ip = freshIp();
    for (let i = 0; i < 10; i += 1) {
      await expect(register(signupFields(), ip)).resolves.toBeDefined();
    }

    const blocked = signupFields();
    await expect(register(blocked, ip)).rejects.toMatchObject(TOO_MANY);

    expect(await prisma.user.count({ where: { email: blocked.email } })).toBe(
      0,
    );
    expect(mailService.sendVerificationEmail).toHaveBeenCalledTimes(10);
  });

  test("이미 가입된 이메일로 시도한 409도 같은 한도에 센다", async () => {
    const taken = await createLocalUser();
    const ip = freshIp();
    await probeTaken(taken.email, ip, 10);

    const blocked = signupFields();
    await expect(register(blocked, ip)).rejects.toMatchObject(TOO_MANY);
    expect(await prisma.user.count({ where: { email: blocked.email } })).toBe(
      0,
    );
    expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
  });

  test("형식이 틀린 본문(400)은 세지 않는다", async () => {
    const ip = freshIp();
    for (let i = 0; i < 10; i += 1) {
      await expect(register(null, ip)).rejects.toMatchObject({
        statusCode: 400,
      });
    }

    await expect(register(signupFields(), ip)).resolves.toBeDefined();
  });

  // 프록시가 IP를 넘기지 않으면 모든 요청이 같은 주소로 보인다. 그 주소로 세면 한 사람이 전체 가입을 막는다.
  test("IP를 모르면 IP 제한을 건너뛴다", async () => {
    const taken = await createLocalUser();
    await probeTaken(taken.email, null, 11);

    await expect(register(signupFields(), null)).resolves.toBeDefined();
  });

  test("다른 IP의 가입은 막히지 않는다", async () => {
    const taken = await createLocalUser();
    const ip = freshIp();
    await probeTaken(taken.email, ip, 10);
    await expect(register(signupFields(), ip)).rejects.toMatchObject(TOO_MANY);

    await expect(register(signupFields(), freshIp())).resolves.toBeDefined();
  });
});

// 화면(가입 폼)의 규칙과 같은 2~50자를 서버에서도 본다. 문자 종류는 막지 않는다.
describe("authService.register — 닉네임 길이", () => {
  const withNickname = (nickname: string) => ({
    ...signupFields(),
    nickname,
  });
  const unique = () => randomUUID().slice(0, 8);

  test.each([
    ["1자", () => "가"],
    ["51자", () => unique() + "x".repeat(43)],
  ])("%s 닉네임이면 400이고 계정을 만들지 않는다", async (_, nickname) => {
    const fields = withNickname(nickname());

    const error = await register(fields).catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
    expect(
      await prisma.user.findUnique({ where: { email: fields.email } }),
    ).toBeNull();
    expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
  });

  test.each([
    ["2자", () => unique().slice(0, 2)],
    ["50자", () => unique() + "x".repeat(42)],
    ["한글·이모지", () => `고양이😀${unique()}`],
  ])("%s 닉네임은 가입된다", async (_, nickname) => {
    const fields = withNickname(nickname());

    const result = await register(fields);

    expect(result.user.nickname).toBe(fields.nickname);
  });
});

// 카카오 가입은 카카오 닉네임을 길이 검사 없이 저장하므로 2~50자를 벗어난 기존 계정이 있다.
// 프로필 수정 화면은 바꾸지 않은 닉네임도 늘 같이 보내므로, 길이는 닉네임을 바꿀 때만 본다.
describe("authService.updateUserProfile — 닉네임 길이", () => {
  const longNickname = () => randomUUID() + "-".repeat(30); // 66자

  async function userWithNickname(nickname: string) {
    const user = await createUser();
    return prisma.user.update({ where: { id: user.id }, data: { nickname } });
  }

  const nicknameOf = async (id: number) =>
    (
      await prisma.user.findUniqueOrThrow({
        where: { id },
        select: { nickname: true },
      })
    ).nickname;

  test("길이 규칙 밖의 기존 닉네임을 그대로 보내고 사진만 바꾸면 성공한다", async () => {
    const user = await userWithNickname(longNickname());

    const updated = await authService.updateUserProfile(user.id, {
      nickname: user.nickname,
      profileImageUrl: `/uploads/profiles/${user.id}/new.webp`,
    });

    expect(updated.nickname).toBe(user.nickname);
    expect(updated.profileImageUrl).toBe(
      `/uploads/profiles/${user.id}/new.webp`,
    );
  });

  test("닉네임 없이 사진만 보내도 성공한다", async () => {
    const user = await userWithNickname(longNickname());

    const updated = await authService.updateUserProfile(user.id, {
      profileImageUrl: `/uploads/profiles/${user.id}/only.webp`,
    });

    expect(updated.nickname).toBe(user.nickname);
  });

  test.each([
    ["1자", () => "나"],
    ["51자", () => randomUUID().slice(0, 8) + "y".repeat(43)],
  ])("%s 닉네임으로 바꾸면 400이고 바꾸지 않는다", async (_, nickname) => {
    const user = await userWithNickname(longNickname());

    const error = await authService
      .updateUserProfile(user.id, { nickname: nickname() })
      .catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
    expect(await nicknameOf(user.id)).toBe(user.nickname);
  });

  test("문자열이 아닌 닉네임이면 400이다", async () => {
    const user = await createUser();

    const error = await authService
      .updateUserProfile(user.id, {
        nickname: { name: "x" } as unknown as string,
      })
      .catch((e) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
  });

  test("규칙 안의 닉네임으로 바꾸면 성공한다", async () => {
    const user = await userWithNickname(longNickname());
    const nickname = `새닉네임-${randomUUID().slice(0, 8)}`;

    const updated = await authService.updateUserProfile(user.id, {
      nickname,
    });

    expect(updated.nickname).toBe(nickname);
  });
});

describe("authService.register — 약관 동의", () => {
  const CONSENT_REQUIRED = { statusCode: 400, code: "CONSENT_REQUIRED" };

  async function expectNotRegistered(body: Record<string, unknown>) {
    await expect(register(body)).rejects.toMatchObject(CONSENT_REQUIRED);
    expect(
      await prisma.user.count({ where: { email: body.email as string } }),
    ).toBe(0);
    expect(mailService.sendVerificationEmail).not.toHaveBeenCalled();
  }

  test("동의 값 없이 보내면 400이고 계정도 메일도 만들지 않는다", async () => {
    const { consent: _consent, ...fields } = signupFields();
    await expectNotRegistered(fields);
  });

  test.each(["ageConfirmed", "termsAgreed", "privacyAgreed"] as const)(
    "필수 항목 %s를 빼면 400이다",
    async (key) => {
      const fields = signupFields();
      await expectNotRegistered({
        ...fields,
        consent: { ...REQUIRED_CONSENT, [key]: false },
      });
    },
  );

  test('true 대신 "true" 문자열을 보내면 동의로 보지 않는다', async () => {
    const fields = signupFields();
    await expectNotRegistered({
      ...fields,
      consent: { ...REQUIRED_CONSENT, termsAgreed: "true" },
    });
  });

  test("필수 항목에 동의하면 서버 시각과 문서 버전을 남기고, 안내 메일은 동의하지 않은 채로 둔다", async () => {
    const fields = signupFields();
    const before = Date.now();

    await register({
      ...fields,
      // 화면이 보낸 시각은 쓰지 않는다.
      termsAgreedAt: "2000-01-01T00:00:00.000Z",
      emailNoticeAgreedAt: "2000-01-01T00:00:00.000Z",
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: fields.email },
    });
    expect(user.termsVersion).toBe(LEGAL_VERSION);
    expect(user.termsAgreedAt?.getTime()).toBeGreaterThanOrEqual(before - 1000);
    expect(user.emailNoticeAgreedAt).toBeNull();
  });

  test("안내 메일 수신에 동의하면 그 시각을 남긴다", async () => {
    const fields = signupFields();

    await register({
      ...fields,
      consent: { ...REQUIRED_CONSENT, emailNotice: true },
    });

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: fields.email },
    });
    expect(user.emailNoticeAgreedAt).not.toBeNull();
    expect(user.emailNoticeAgreedAt).toEqual(user.termsAgreedAt);
  });
});

/** 카카오 회원번호처럼 숫자만 있는 겹치지 않는 값. 자리 표시 이메일(kakao_<숫자>@kakao.com)에도 쓴다. */
const numericKakaoId = () =>
  `${Date.now()}${Math.floor(Math.random() * 1_000_000)}`;

/** 카카오 콜백이 사용자 정보로 만드는 프로필 */
function kakaoProfile(overrides: Partial<SocialProfile> = {}): SocialProfile {
  const suffix = randomUUID().slice(0, 8);
  return {
    provider: "kakao",
    providerId: numericKakaoId(),
    email: `kakao-${suffix}@example.test`,
    name: `kakao-${suffix}`,
    profileImageUrl: null,
    ...overrides,
  };
}

const usersWithKakaoId = (kakaoId: string) =>
  prisma.user.count({ where: { kakaoId } });

describe("카카오 로그인 — 처음 온 계정은 동의 화면으로", () => {
  test("처음 온 카카오 계정은 콜백에서 만들지 않는다", async () => {
    const profile = kakaoProfile();

    await expect(authService.loginWithKakao(profile)).resolves.toBeNull();

    expect(await usersWithKakaoId(profile.providerId)).toBe(0);
    expect(
      (await browsers.cookies()).get(REFRESH_TOKEN_COOKIE),
    ).toBeUndefined();
  });

  test("같은 이메일로 다른 방법으로 가입한 계정이 있으면 동의 화면에 가기 전에 409다", async () => {
    const taken = await createLocalUser();

    await expect(
      authService.loginWithKakao(kakaoProfile({ email: taken.email })),
    ).rejects.toMatchObject({ statusCode: 409, code: "EMAIL_ALREADY_EXISTS" });
  });

  test("이미 가입한 카카오 계정은 동의 없이 바로 로그인된다", async () => {
    const profile = kakaoProfile();
    const user = await prisma.user.create({
      data: {
        email: profile.email,
        nickname: profile.name as string,
        kakaoId: profile.providerId,
        provider: "kakao",
      },
    });

    await expect(authService.loginWithKakao(profile)).resolves.toMatchObject({
      id: user.id,
    });
    expect(
      (await browsers.cookies()).get(REFRESH_TOKEN_COOKIE)?.value,
    ).toBeTruthy();
  });
});

describe("소셜 가입 — 약관 동의 뒤 계정 생성", () => {
  test("가입을 기다리는 쿠키가 없으면 410이고 계정을 만들지 않는다", async () => {
    await expect(socialSignupService.pending()).resolves.toBeNull();
    await expect(
      socialSignupService.complete({ consent: REQUIRED_CONSENT }),
    ).rejects.toMatchObject({
      statusCode: 410,
      code: "SOCIAL_SIGNUP_EXPIRED",
    });
  });

  test("동의하지 않으면 400이고, 쿠키를 남겨 두어 동의하면 가입된다", async () => {
    const profile = kakaoProfile();
    await socialSignupService.hold(profile);

    await expect(socialSignupService.pending()).resolves.toEqual({
      provider: "kakao",
      name: profile.name,
      canReceiveEmail: true,
    });

    await expect(
      socialSignupService.complete({
        consent: { ...REQUIRED_CONSENT, privacyAgreed: false },
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: "CONSENT_REQUIRED" });
    expect(await usersWithKakaoId(profile.providerId)).toBe(0);

    const user = await socialSignupService.complete({
      consent: { ...REQUIRED_CONSENT, emailNotice: true },
    });

    const saved = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });
    expect(saved).toMatchObject({
      kakaoId: profile.providerId,
      googleId: null,
      email: profile.email,
      nickname: profile.name,
      provider: "kakao",
      password: null,
      emailVerified: true,
      termsVersion: LEGAL_VERSION,
    });
    expect(saved.termsAgreedAt).not.toBeNull();
    expect(saved.emailNoticeAgreedAt).not.toBeNull();

    const cookieStore = await browsers.cookies();
    expect(cookieStore.get(REFRESH_TOKEN_COOKIE)?.value).toBeTruthy();
    // 가입을 마치면 기다리던 프로필 쿠키를 지워 다시 가입하지 못한다.
    expect(cookieStore.get(SOCIAL_SIGNUP_COOKIE)?.value).toBe("");
    await expect(socialSignupService.pending()).resolves.toBeNull();
  });

  test("카카오가 이메일을 주지 않은 계정은 안내 메일 항목이 없고, 동의를 보내도 남기지 않는다", async () => {
    const kakaoId = numericKakaoId();
    const profile = kakaoProfile({
      providerId: kakaoId,
      email: kakaoPlaceholderEmail(kakaoId),
    });
    await socialSignupService.hold(profile);

    await expect(socialSignupService.pending()).resolves.toMatchObject({
      canReceiveEmail: false,
    });
    const user = await socialSignupService.complete({
      consent: { ...REQUIRED_CONSENT, emailNotice: true },
    });

    const saved = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });
    expect(saved.termsAgreedAt).not.toBeNull();
    expect(saved.emailNoticeAgreedAt).toBeNull();
  });

  test("동의 버튼을 두 번 눌러 요청이 겹치면 계정은 하나만 생기고 늦은 쪽은 409다", async () => {
    const profile = kakaoProfile();

    const results = await Promise.allSettled([
      authService.signUpWithSocial(profile, REQUIRED_CONSENT),
      authService.signUpWithSocial(profile, REQUIRED_CONSENT),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const rejected = results.find((r) => r.status === "rejected");
    expect(rejected?.reason).toMatchObject({
      statusCode: 409,
      code: "SOCIAL_ALREADY_REGISTERED",
    });
    expect(await usersWithKakaoId(profile.providerId)).toBe(1);
  });

  describe("확인한 뒤 만들기 전에 다른 가입이 끼어들 때", () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    test("같은 이메일로 다른 가입이 끝났으면 이메일 중복 409다(다시 로그인하라고 하지 않는다)", async () => {
      const profile = kakaoProfile();
      await createLocalUser({ email: profile.email });
      // 이메일을 확인하는 순간에는 아직 없었던 것으로 만든다.
      vi.spyOn(prisma.user, "findUnique").mockResolvedValueOnce(null);

      await expect(
        authService.signUpWithSocial(profile, REQUIRED_CONSENT),
      ).rejects.toMatchObject({
        statusCode: 409,
        code: "EMAIL_ALREADY_EXISTS",
      });
      expect(await usersWithKakaoId(profile.providerId)).toBe(0);
    });

    test("고른 닉네임을 다른 가입이 가져갔으면 다음 번호로 가입한다", async () => {
      const name = `겹치는이름-${randomUUID().slice(0, 8)}`;
      await prisma.user.create({
        data: { email: `taken-${randomUUID()}@example.test`, nickname: name },
      });
      // 닉네임을 고르는 순간에는 비어 있던 것으로 만든다.
      vi.spyOn(prisma.user, "findFirst").mockResolvedValueOnce(null);

      const user = await authService.signUpWithSocial(
        kakaoProfile({ name }),
        REQUIRED_CONSENT,
      );

      expect(user.nickname).toBe(`${name}_1`);
    });
  });

  test("동의 화면에 머무는 동안 같은 이메일로 다른 계정이 생기면 409다", async () => {
    const profile = kakaoProfile();
    await createLocalUser({ email: profile.email });

    await expect(
      authService.signUpWithSocial(profile, REQUIRED_CONSENT),
    ).rejects.toMatchObject({ statusCode: 409, code: "EMAIL_ALREADY_EXISTS" });
    expect(await usersWithKakaoId(profile.providerId)).toBe(0);
  });

  test.each([
    ["이름이 없으면", null],
    ["한 글자 이름이면", "김"],
    ["탈퇴 표시 이름이면", "탈퇴한 사용자"],
  ])(
    "카카오 계정 %s 카카오_<회원번호> 닉네임으로 가입한다",
    async (_, name) => {
      const profile = kakaoProfile({ name });

      const user = await authService.signUpWithSocial(
        profile,
        REQUIRED_CONSENT,
      );

      expect(user.nickname).toBe(`카카오_${profile.providerId}`);
    },
  );
});

describe("authService.updateUserProfile — 서비스 안내 메일 수신", () => {
  const noticeOf = async (id: number) =>
    (
      await prisma.user.findUniqueOrThrow({
        where: { id },
        select: { emailNoticeAgreedAt: true },
      })
    ).emailNoticeAgreedAt;

  test("켜면 시각을 남기고, 켠 채로 다시 저장해도 처음 시각을 그대로 둔다", async () => {
    const user = await createUser();

    await authService.updateUserProfile(user.id, { emailNoticeAgreed: true });
    const agreedAt = await noticeOf(user.id);
    expect(agreedAt).not.toBeNull();

    await authService.updateUserProfile(user.id, {
      nickname: user.nickname,
      emailNoticeAgreed: true,
    });
    expect(await noticeOf(user.id)).toEqual(agreedAt);
  });

  test("끄면 비운다", async () => {
    const user = await createUser();
    await authService.updateUserProfile(user.id, { emailNoticeAgreed: true });

    await authService.updateUserProfile(user.id, { emailNoticeAgreed: false });

    expect(await noticeOf(user.id)).toBeNull();
  });

  test("값을 보내지 않으면 바꾸지 않는다", async () => {
    const user = await createUser();
    await authService.updateUserProfile(user.id, { emailNoticeAgreed: true });

    await authService.updateUserProfile(user.id, { nickname: user.nickname });

    expect(await noticeOf(user.id)).not.toBeNull();
  });

  test("카카오 자리 표시 주소인 계정은 켜도 남기지 않는다", async () => {
    const kakaoId = numericKakaoId();
    const user = await prisma.user.create({
      data: {
        email: kakaoPlaceholderEmail(kakaoId),
        nickname: `kakao-${randomUUID().slice(0, 8)}`,
        kakaoId,
        provider: "kakao",
      },
    });

    await authService.updateUserProfile(user.id, { emailNoticeAgreed: true });

    expect(await noticeOf(user.id)).toBeNull();
  });
});

describe("Google 로그인", () => {
  /** ID 토큰에서 꺼낸 값 모양. sub은 Google 계정마다 다른 숫자 문자열이다. */
  function googleAccount(overrides: Partial<GoogleLogin> = {}): GoogleLogin {
    const suffix = randomUUID().slice(0, 8);
    return {
      googleId: `1101694844743862${suffix}`,
      email: `google-${suffix}@example.test`,
      emailVerified: true,
      name: `구글사용자-${suffix}`,
      profileImageUrl: "https://lh3.googleusercontent.com/a/photo",
      ...overrides,
    };
  }

  type GoogleLogin = Parameters<typeof authService.loginWithGoogle>[0];

  /** 콜백(googleAuthService.finishLogin)이 쿠키에 담는 프로필 */
  const googleProfile = (account: GoogleLogin): SocialProfile => ({
    provider: "google",
    providerId: account.googleId,
    email: account.email,
    name: account.name,
    profileImageUrl: account.profileImageUrl,
  });

  /** 콜백을 지나 약관 동의 화면에서 동의해 가입한다. */
  async function signUpGoogle(account: GoogleLogin) {
    await expect(authService.loginWithGoogle(account)).resolves.toBeNull();
    return authService.signUpWithSocial(
      googleProfile(account),
      REQUIRED_CONSENT,
    );
  }

  test("처음 온 Google 계정은 콜백에서 만들지 않는다", async () => {
    const account = googleAccount();
    const browser = browsers.open();

    await expect(authService.loginWithGoogle(account)).resolves.toBeNull();

    expect(
      await prisma.user.count({ where: { googleId: account.googleId } }),
    ).toBe(0);
    expect(browser.jar.has(REFRESH_TOKEN_COOKIE)).toBe(false);
  });

  test("동의하면 비밀번호 없는 Google 계정으로 가입시키고 로그인 쿠키를 굽는다", async () => {
    const account = googleAccount();
    const browser = browsers.open();

    const result = await signUpGoogle(account);

    const user = await prisma.user.findUniqueOrThrow({
      where: { id: result.id },
    });
    expect(user).toMatchObject({
      email: account.email,
      nickname: account.name,
      googleId: account.googleId,
      kakaoId: null,
      provider: "google",
      password: null,
      emailVerified: true,
      role: "user",
      credits: 100,
      profileImageUrl: account.profileImageUrl,
      deletedAt: null,
      termsVersion: LEGAL_VERSION,
    });
    expect(user.emailVerifiedAt).not.toBeNull();
    expect(user.termsAgreedAt).not.toBeNull();
    expect(
      await prisma.refreshToken.count({ where: { userId: user.id } }),
    ).toBe(1);
    expect(browser.jar.has(REFRESH_TOKEN_COOKIE)).toBe(true);
  });

  test("콜백에서 쿠키에 둔 Google 프로필은 동의 화면에서 Google로 보인다", async () => {
    const account = googleAccount({ name: null });
    await socialSignupService.hold(googleProfile(account));

    await expect(socialSignupService.pending()).resolves.toEqual({
      provider: "google",
      name: null,
      canReceiveEmail: true,
    });
  });

  test("이미 가입한 Google 계정은 이메일이 바뀌어도 googleId로 같은 계정에 로그인한다", async () => {
    const account = googleAccount();
    const first = await signUpGoogle(account);

    const second = await authService.loginWithGoogle({
      ...account,
      email: `changed-${randomUUID().slice(0, 8)}@example.test`,
      name: "바뀐 이름",
    });

    expect(second?.id).toBe(first.id);
    expect(
      await prisma.user.count({ where: { googleId: account.googleId } }),
    ).toBe(1);
    // 가입한 뒤 바뀐 이름·이메일로 닉네임을 덮지 않는다.
    expect(second?.nickname).toBe(account.name);
  });

  test("이메일 인증을 마치지 않은 Google 계정은 동의 화면에 보내지 않는다", async () => {
    const account = googleAccount({ emailVerified: false });

    await expect(authService.loginWithGoogle(account)).rejects.toMatchObject({
      statusCode: 400,
      code: "GOOGLE_EMAIL_NOT_VERIFIED",
    });
    expect(await prisma.user.count({ where: { email: account.email } })).toBe(
      0,
    );
  });

  test("같은 이메일로 가입한 로컬 계정이 있으면 409이고 그 계정에 잇지 않는다", async () => {
    const local = await createLocalUser();

    await expect(
      authService.loginWithGoogle(googleAccount({ email: local.email })),
    ).rejects.toMatchObject({ statusCode: 409, code: "EMAIL_ALREADY_EXISTS" });

    const after = await prisma.user.findUniqueOrThrow({
      where: { id: local.id },
    });
    expect(after.googleId).toBeNull();
    expect(after.provider).toBe("local");
  });

  test("닉네임이 겹치면 뒤에 번호를 붙인다", async () => {
    const name = `겹치는이름-${randomUUID().slice(0, 8)}`;
    const first = await signUpGoogle(googleAccount({ name }));
    const second = await signUpGoogle(googleAccount({ name }));
    const third = await signUpGoogle(googleAccount({ name }));

    expect([first.nickname, second.nickname, third.nickname]).toEqual([
      name,
      `${name}_1`,
      `${name}_2`,
    ]);
  });

  test.each([
    ["이름이 없으면", null],
    ["탈퇴 표시 이름이면", "탈퇴한 사용자"],
  ])("%s 구글_<sub> 닉네임으로 가입한다", async (_, name) => {
    const account = googleAccount({ name });

    const result = await signUpGoogle(account);

    expect(result.nickname).toBe(`구글_${account.googleId}`);
  });

  test("Google 계정으로 비밀번호 로그인을 하면 Google 로그인을 쓰라고 안내한다", async () => {
    const account = googleAccount();
    await signUpGoogle(account);

    await expect(
      login(account.email, "any-password", freshIp()),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: "GOOGLE_ACCOUNT",
      message:
        "Google 로그인으로 가입된 계정입니다. Google 로그인을 사용해주세요.",
    });
  });
});

describe("가입 지급 — 크레딧 원장", () => {
  const ledgerRows = async (userId: number) =>
    (
      await prisma.creditTransaction.findMany({
        where: { userId },
        orderBy: { id: "asc" },
      })
    ).map((row) => [row.type, row.amount, row.balanceAfter]);

  test("이메일 가입은 가입 지급 행으로 원장을 시작하고, 다음 변경에 기초 잔액을 남기지 않는다", async () => {
    const fields = signupFields();
    await register(fields);

    const user = await prisma.user.findUniqueOrThrow({
      where: { email: fields.email },
    });
    expect(user.creditLedgerStartedAt).not.toBeNull();
    expect(await ledgerRows(user.id)).toEqual([["SIGNUP_BONUS", 100, 100]]);

    const job = await createJobRow({ userId: user.id, creditCost: 5 });
    await prisma.$transaction((tx) => creditService.refundJob(tx, job));
    expect(await ledgerRows(user.id)).toEqual([
      ["SIGNUP_BONUS", 100, 100],
      ["GENERATION_REFUND", 5, 105],
    ]);
  });

  test("소셜 가입도 가입 지급 행을 남기고, 동의를 두 번 눌러도 한 줄이다", async () => {
    const profile = kakaoProfile();

    await Promise.allSettled([
      authService.signUpWithSocial(profile, REQUIRED_CONSENT),
      authService.signUpWithSocial(profile, REQUIRED_CONSENT),
    ]);

    const user = await prisma.user.findUniqueOrThrow({
      where: { kakaoId: profile.providerId },
    });
    expect(await ledgerRows(user.id)).toEqual([["SIGNUP_BONUS", 100, 100]]);
    const [state] = await creditService.checkLedgers([user.id]);
    expect(state.issues).toEqual([]);
  });

  test("가입이 실패하면(이미 쓰는 이메일) 원장 행도 남지 않는다", async () => {
    const fields = signupFields();
    await register(fields);
    const before = await prisma.creditTransaction.count();

    await expect(
      register({ ...signupFields(), email: fields.email }),
    ).rejects.toMatchObject({ statusCode: 409 });

    expect(await prisma.creditTransaction.count()).toBe(before);
  });
});
