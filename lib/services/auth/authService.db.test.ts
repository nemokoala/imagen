import { createHash, randomUUID } from "node:crypto";
import { compare, hash } from "bcryptjs";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { prisma } from "@/lib/prisma";
import { mailService } from "@/lib/services/mail/mailService";
import { createJobRow, createUser } from "@/test/db/factories";
import { browsers } from "@/test/fakeBrowser";
import {
  REFRESH_TOKEN_COOKIE,
  TRUSTED_BROWSER_COOKIE,
} from "@/constants/auth.constants";
import { authService } from "./authService";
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
async function createLocalUser({ emailVerified = true } = {}) {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `login-${suffix}@example.test`,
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

describe("authService.loginWithGoogle", () => {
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

  test("처음 오면 비밀번호 없는 Google 계정으로 가입시키고 로그인 쿠키를 굽는다", async () => {
    const account = googleAccount();
    const browser = browsers.open();

    const result = await authService.loginWithGoogle(account);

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
    });
    expect(user.emailVerifiedAt).not.toBeNull();
    expect(
      await prisma.refreshToken.count({ where: { userId: user.id } }),
    ).toBe(1);
    expect(browser.jar.has(REFRESH_TOKEN_COOKIE)).toBe(true);
  });

  test("이미 가입한 Google 계정은 이메일이 바뀌어도 googleId로 같은 계정에 로그인한다", async () => {
    const account = googleAccount();
    const first = await authService.loginWithGoogle(account);

    const second = await authService.loginWithGoogle({
      ...account,
      email: `changed-${randomUUID().slice(0, 8)}@example.test`,
      name: "바뀐 이름",
    });

    expect(second.id).toBe(first.id);
    expect(
      await prisma.user.count({ where: { googleId: account.googleId } }),
    ).toBe(1);
    // 가입한 뒤 바뀐 이름·이메일로 닉네임을 덮지 않는다.
    expect(second.nickname).toBe(account.name);
  });

  test("이메일 인증을 마치지 않은 Google 계정은 가입시키지 않는다", async () => {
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
    const first = await authService.loginWithGoogle(googleAccount({ name }));
    const second = await authService.loginWithGoogle(googleAccount({ name }));
    const third = await authService.loginWithGoogle(googleAccount({ name }));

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

    const result = await authService.loginWithGoogle(account);

    expect(result.nickname).toBe(`구글_${account.googleId}`);
  });

  test("Google 계정으로 비밀번호 로그인을 하면 Google 로그인을 쓰라고 안내한다", async () => {
    const account = googleAccount();
    await authService.loginWithGoogle(account);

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
