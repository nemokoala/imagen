import { randomUUID } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { hash } from "bcryptjs";
import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, test, vi } from "vitest";
import {
  ImageJobKind,
  ImageJobStatus,
  NotificationType,
} from "@/lib/generated/prisma";
import { prisma } from "@/lib/prisma";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  createJobRow,
  createUser,
  creditsOf,
  REQUIRED_CONSENT,
  resetImageJobState,
} from "@/test/db/factories";
import { DB_TEST_UPLOAD_PATH } from "@/test/db/uploadPath";
import { LEGAL_VERSION } from "@/constants/legal.constants";
import { browsers } from "@/test/fakeBrowser";
import { attendanceService } from "@/lib/services/attendance/attendanceService";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import { commentService } from "@/lib/services/image/commentService";
import { imageRetrievalService } from "@/lib/services/image/imageRetrievalService";
import { imageJobService } from "@/lib/services/image/jobs/imageJobService";
import { likeService } from "@/lib/services/image/likeService";
import { saveEditInputs } from "@/lib/services/image/jobs/jobInputs";
import { notificationService } from "@/lib/services/notification/notificationService";
import { fcmService } from "@/lib/services/notification/fcmService";
import { authService } from "./authService";
import {
  WITHDRAWAL_CANCEL_REASON,
  withdrawalService,
} from "./withdrawalService";

// 로그인이 구운 쿠키가 같은 브라우저의 다음 요청에 실리게, next/headers를 가짜 브라우저로 바꾼다.
vi.mock("next/headers", async () => {
  const { browsers } = await import("@/test/fakeBrowser");
  return { cookies: () => browsers.cookies() };
});

// 접수 때 헬스체크가 실제 AI 서버에 닿지 않게 한다.
vi.mock("@/lib/services/image/jobs/localHealth", () => ({
  checkLocalModelHealth: vi.fn(async () => true),
  getCachedLocalModelHealth: vi.fn(() => undefined),
  markLocalModelUnavailable: vi.fn(),
}));

const PASSWORD = "withdraw-pass-1234";

/** 비밀번호가 있는 로컬 계정. 해시 비용을 낮춰 테스트를 빠르게 한다. */
async function createLocalUser(credits = 70) {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `local-${suffix}@example.test`,
      nickname: `local-${suffix}`,
      password: await hash(PASSWORD, 4),
      credits,
      fcmToken: "fcm-token",
      profileImageUrl: `/api/uploads/profiles/0/${suffix}.png`,
      termsAgreedAt: new Date(),
      termsVersion: LEGAL_VERSION,
      emailNoticeAgreedAt: new Date(),
    },
  });
}

async function createKakaoUser() {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `kakao-${suffix}@example.test`,
      nickname: `kakao-${suffix}`,
      provider: "kakao",
      kakaoId: `kakao-${suffix}`,
    },
  });
}

async function createGoogleUser() {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `google-${suffix}@example.test`,
      nickname: `google-${suffix}`,
      provider: "google",
      googleId: `google-${suffix}`,
    },
  });
}

const userOf = (id: number) => prisma.user.findUniqueOrThrow({ where: { id } });

const createImage = (userId: number) =>
  prisma.generatedImage.create({
    data: {
      userId,
      prompt: "바다 위 등대",
      imageUrl: `/api/uploads/images/${userId}/${randomUUID()}.png`,
      model: Model.Z_IMAGE,
    },
  });

const activeJobCount = (userId: number) =>
  prisma.imageJob.count({
    where: {
      userId,
      status: { in: [ImageJobStatus.PENDING, ImageJobStatus.RUNNING] },
    },
  });

type CookieStore = Parameters<typeof authService.getUserIdFromCookie>[0];

/** 액세스 토큰 쿠키만 있는 쿠키 저장소. getUserIdFromCookie는 get만 쓴다. */
const cookieStoreWith = (userId: number) => {
  const token = jwt.sign(
    { userId, type: "access" },
    process.env.JWT_SECRET as string,
  );
  return { get: () => ({ value: token }) } as unknown as CookieStore;
};

const rejectionCode = (result: PromiseSettledResult<unknown>) =>
  result.status === "rejected"
    ? (result.reason as { code?: string }).code
    : undefined;

beforeEach(async () => {
  await resetImageJobState();
  browsers.open();
});

describe("회원 탈퇴 — 계정 정보", () => {
  test("비밀번호가 맞으면 개인정보를 지우고 탈퇴 시각을 남긴다", async () => {
    const user = await createLocalUser(70);

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    const after = await userOf(user.id);
    expect(after.deletedAt).not.toBeNull();
    expect(after.email).not.toBe(user.email);
    expect(after.email.endsWith("@withdrawn.invalid")).toBe(true);
    expect(after.nickname).not.toBe(user.nickname);
    expect(after).toMatchObject({
      password: null,
      kakaoId: null,
      fcmToken: null,
      profileImageUrl: null,
      emailNoticeAgreedAt: null,
      credits: 0,
      role: "user",
    });
    // 가입 약관 동의 기록은 생성 요청·출석 기록처럼 남긴다.
    expect(after.termsAgreedAt).toEqual(user.termsAgreedAt);
    expect(after.termsVersion).toBe(LEGAL_VERSION);
  });

  // 비밀번호를 맞히면 확인 단계가 실패 기록을 먼저 지운다. 탈퇴 쪽 삭제를 보려고 비밀번호 없는 계정으로 본다.
  test("세션·인증 메일 토큰·로그인 실패 기록·받은 알림을 지운다", async () => {
    const user = await createKakaoUser();
    const other = await createUser();
    const future = new Date(Date.now() + 60 * 60_000);
    await prisma.refreshToken.create({
      data: { userId: user.id, tokenHash: randomUUID(), expiresAt: future },
    });
    await prisma.emailVerificationToken.create({
      data: { userId: user.id, tokenHash: randomUUID(), expiresAt: future },
    });
    await prisma.loginAttempt.createMany({
      data: [
        { userId: user.id, ipAddress: "127.0.0.1" },
        { userId: user.id, ipAddress: "127.0.0.1", trusted: true },
      ],
    });
    await prisma.notification.create({
      data: {
        userId: user.id,
        actorId: other.id,
        type: NotificationType.LIKE,
        message: `${other.nickname}님이 회원님의 이미지를 좋아합니다.`,
      },
    });

    await withdrawalService.withdraw(user.id, {});

    const where = { where: { userId: user.id } };
    expect(await prisma.refreshToken.count(where)).toBe(0);
    expect(await prisma.emailVerificationToken.count(where)).toBe(0);
    expect(await prisma.loginAttempt.count(where)).toBe(0);
    expect(await prisma.notification.count(where)).toBe(0);
  });

  test("생성한 이미지·댓글·좋아요·출석·끝난 생성 요청 기록은 남는다", async () => {
    const user = await createLocalUser();
    const other = await createUser();
    const ownImage = await createImage(user.id);
    const othersImage = await createImage(other.id);
    await prisma.imageComment.create({
      data: { userId: user.id, imageId: othersImage.id, content: "멋져요" },
    });
    await prisma.imageLike.create({
      data: { userId: user.id, imageId: othersImage.id },
    });
    await prisma.attendanceCheckIn.create({
      data: { userId: user.id, dateKey: "2026-12-07", reward: 10 },
    });
    await createJobRow({ userId: user.id, status: ImageJobStatus.SUCCEEDED });
    await createJobRow({ userId: user.id, status: ImageJobStatus.FAILED });

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    const where = { where: { userId: user.id } };
    expect(
      await prisma.generatedImage.findUnique({ where: { id: ownImage.id } }),
    ).not.toBeNull();
    expect(await prisma.imageComment.count(where)).toBe(1);
    expect(await prisma.imageLike.count(where)).toBe(1);
    expect(await prisma.attendanceCheckIn.count(where)).toBe(1);
    expect(await prisma.imageJob.count(where)).toBe(2);
  });

  test("남에게 보낸 알림 문구의 닉네임을 '탈퇴한 사용자'로 바꾼다", async () => {
    const user = await createLocalUser();
    const other = await createUser();
    const like = await prisma.notification.create({
      data: {
        userId: other.id,
        actorId: user.id,
        type: NotificationType.LIKE,
        message: `${user.nickname}님이 회원님의 이미지를 좋아합니다.`,
      },
    });
    const reply = await prisma.notification.create({
      data: {
        userId: other.id,
        actorId: user.id,
        type: NotificationType.COMMENT,
        message: `${user.nickname}님이 회원님의 댓글에 답글을 남겼습니다.`,
      },
    });
    const unknown = await prisma.notification.create({
      data: {
        userId: other.id,
        actorId: user.id,
        type: NotificationType.COMMENT,
        message: `${user.nickname}이(가) 다녀갔습니다.`,
      },
    });

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    const messageOf = async (id: number) =>
      (await prisma.notification.findUnique({ where: { id } }))?.message;
    expect(await messageOf(like.id)).toBe(
      "탈퇴한 사용자님이 회원님의 이미지를 좋아합니다.",
    );
    expect(await messageOf(reply.id)).toBe(
      "탈퇴한 사용자님이 회원님의 댓글에 답글을 남겼습니다.",
    );
    // 형식을 알 수 없어 닉네임이 남을 수 있는 알림은 지운다.
    expect(await messageOf(unknown.id)).toBeUndefined();
  });

  test("갤러리·댓글·알림에서 작성자가 '탈퇴한 사용자'로 보인다", async () => {
    const user = await createLocalUser();
    const other = await createUser();
    const ownImage = await createImage(user.id);
    const othersImage = await createImage(other.id);
    await prisma.imageComment.create({
      data: { userId: user.id, imageId: othersImage.id, content: "멋져요" },
    });
    await prisma.notification.create({
      data: {
        userId: other.id,
        actorId: user.id,
        type: NotificationType.LIKE,
        message: `${user.nickname}님이 회원님의 이미지를 좋아합니다.`,
      },
    });

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    const withdrawnAuthor = {
      id: user.id,
      nickname: "탈퇴한 사용자",
      profileImageUrl: null,
    };
    const image = await imageRetrievalService.getImageById(ownImage.id);
    expect(image?.user).toEqual(withdrawnAuthor);

    const [comment] = await commentService.getCommentsByImageId(othersImage.id);
    expect(comment.user).toEqual(withdrawnAuthor);

    const {
      notifications: [notification],
    } = await notificationService.getNotifications(other.id, {
      cursor: null,
      limit: 20,
      unreadOnly: false,
    });
    expect(notification.actor).toEqual(withdrawnAuthor);
  });

  test("탈퇴한 사람의 이미지에 좋아요가 달려도 알림을 만들지 않는다", async () => {
    const user = await createLocalUser();
    const other = await createUser();
    const ownImage = await createImage(user.id);
    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    await expect(
      likeService.toggleLike(other.id, ownImage.id),
    ).resolves.toEqual({ liked: true });

    expect(
      await prisma.notification.count({ where: { userId: user.id } }),
    ).toBe(0);
  });

  test("프로필 사진 폴더는 지우고 생성 이미지 폴더는 남긴다", async () => {
    const user = await createLocalUser();
    const profileDir = join(DB_TEST_UPLOAD_PATH, "profiles", String(user.id));
    const imageDir = join(DB_TEST_UPLOAD_PATH, "images", String(user.id));
    await mkdir(profileDir, { recursive: true });
    await mkdir(imageDir, { recursive: true });
    await writeFile(join(profileDir, "profile.png"), "x");
    await writeFile(join(imageDir, "image.png"), "x");

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    expect(existsSync(profileDir)).toBe(false);
    expect(existsSync(join(imageDir, "image.png"))).toBe(true);
  });
});

describe("회원 탈퇴 — 본인 확인과 거절", () => {
  test("비밀번호가 틀리거나 없으면 아무것도 바꾸지 않는다", async () => {
    const user = await createLocalUser();

    await expect(
      withdrawalService.withdraw(user.id, { password: "wrong-password" }),
    ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });
    await expect(withdrawalService.withdraw(user.id, {})).rejects.toMatchObject(
      { code: "PASSWORD_REQUIRED" },
    );

    const after = await userOf(user.id);
    expect(after.deletedAt).toBeNull();
    expect(after.email).toBe(user.email);
  });

  // 같은 비밀번호를 맞히는 시도라, 로그인했던 브라우저의 로그인과 따로 세면 탈퇴 창으로 그 칸의 예산이 는다.
  test("탈퇴 확인 실패는 로그인했던 브라우저의 로그인 실패와 한 칸에서 세어 함께 잠기고, 처음 보는 브라우저의 로그인은 막지 않는다", async () => {
    const user = await createLocalUser();
    const origin = { ip: null, userAgent: "vitest" };
    await authService.login(user.email, PASSWORD, origin);
    for (let i = 0; i < 3; i += 1) {
      await expect(
        withdrawalService.withdraw(user.id, { password: "wrong-password" }),
      ).rejects.toMatchObject({ code: "INVALID_PASSWORD" });
    }
    for (let i = 0; i < 2; i += 1) {
      await expect(
        authService.login(user.email, "wrong-password", origin),
      ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    }

    await expect(
      authService.login(user.email, PASSWORD, origin),
    ).rejects.toMatchObject({ statusCode: 429, code: "TOO_MANY_ATTEMPTS" });
    await expect(
      withdrawalService.withdraw(user.id, { password: PASSWORD }),
    ).rejects.toMatchObject({ statusCode: 429, code: "TOO_MANY_ATTEMPTS" });
    expect((await userOf(user.id)).deletedAt).toBeNull();

    browsers.open();
    await expect(
      authService.login(user.email, PASSWORD, origin),
    ).resolves.toMatchObject({ id: user.id });
  });

  // 요구: 이메일만 아는 사람이 로그인 창에서 남긴 실패가 로그인한 사용자의 탈퇴를 막지 않는다.
  test("처음 보는 브라우저의 로그인 실패로 잠겨도 로그인한 사용자는 맞는 비밀번호로 탈퇴할 수 있다", async () => {
    const user = await createLocalUser();
    const origin = { ip: null, userAgent: "vitest" };
    const home = browsers.open();
    await authService.login(user.email, PASSWORD, origin);

    browsers.open();
    for (let i = 0; i < 5; i += 1) {
      await expect(
        authService.login(user.email, "wrong-password", origin),
      ).rejects.toMatchObject({ code: "INVALID_CREDENTIALS" });
    }
    await expect(
      authService.login(user.email, PASSWORD, origin),
    ).rejects.toMatchObject({ statusCode: 429, code: "TOO_MANY_ATTEMPTS" });

    // 탈퇴 라우트처럼 로그인 쿠키로 사용자를 확인한 뒤 탈퇴한다.
    browsers.use(home);
    const userId = await authService.getUserIdFromCookie(
      (await browsers.cookies()) as unknown as CookieStore,
    );
    await withdrawalService.withdraw(userId, { password: PASSWORD });
    expect((await userOf(user.id)).deletedAt).not.toBeNull();
  });

  test("관리자는 탈퇴할 수 없다", async () => {
    const admin = await createUser();
    await prisma.user.update({
      where: { id: admin.id },
      data: { role: "admin" },
    });

    await expect(
      withdrawalService.withdraw(admin.id, {}),
    ).rejects.toMatchObject({ code: "ADMIN_CANNOT_WITHDRAW" });
    expect((await userOf(admin.id)).deletedAt).toBeNull();
  });

  test("이미 탈퇴한 계정은 다시 탈퇴할 수 없다", async () => {
    const user = await createKakaoUser();
    await withdrawalService.withdraw(user.id, {});

    await expect(withdrawalService.withdraw(user.id, {})).rejects.toMatchObject(
      { code: "USER_NOT_FOUND" },
    );
  });
});

describe("회원 탈퇴 — 다시 가입", () => {
  test("카카오 계정은 비밀번호 없이 탈퇴하고, 다시 로그인하면 새 계정으로 시작한다", async () => {
    const user = await createKakaoUser();

    await withdrawalService.withdraw(user.id, {});

    const profile = {
      provider: "kakao" as const,
      providerId: user.kakaoId as string,
      email: user.email,
      name: user.nickname,
      profileImageUrl: null,
    };
    // 탈퇴하면 카카오 ID를 비우므로 처음 온 계정으로 보고 약관 동의부터 받는다.
    expect(await authService.loginWithKakao(profile)).toBeNull();
    const rejoined = await authService.signUpWithSocial(
      profile,
      REQUIRED_CONSENT,
    );
    expect(rejoined.id).not.toBe(user.id);
    expect(rejoined.credits).toBe(100);
    expect((await userOf(user.id)).kakaoId).toBeNull();
  });

  test("Google 계정은 비밀번호 없이 탈퇴하고, 다시 로그인하면 새 계정으로 시작한다", async () => {
    const user = await createGoogleUser();

    await withdrawalService.withdraw(user.id, {});

    const login = {
      googleId: user.googleId as string,
      email: user.email,
      emailVerified: true,
      name: user.nickname,
      profileImageUrl: null,
    };
    // 탈퇴하면 Google ID를 비우므로 처음 온 계정으로 보고 약관 동의부터 받는다.
    expect(await authService.loginWithGoogle(login)).toBeNull();
    const rejoined = await authService.signUpWithSocial(
      {
        provider: "google",
        providerId: login.googleId,
        email: login.email,
        name: login.name,
        profileImageUrl: null,
      },
      REQUIRED_CONSENT,
    );
    expect(rejoined.id).not.toBe(user.id);
    expect(rejoined.credits).toBe(100);
    expect((await userOf(user.id)).googleId).toBeNull();
  });

  test("같은 이메일·닉네임으로 다시 가입할 수 있다", async () => {
    const user = await createLocalUser();

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    await expect(
      authService.checkExistingUser(user.email, user.nickname),
    ).resolves.toBeUndefined();
  });

  test("'탈퇴한 사용자'로 시작하는 닉네임은 가입·수정에 쓸 수 없다", async () => {
    const user = await createUser();

    await expect(
      authService.validateRegisterData({
        email: "new@example.test",
        password: "password-1234",
        nickname: "탈퇴한 사용자",
      }),
    ).rejects.toMatchObject({ code: "RESERVED_NICKNAME" });
    await expect(
      authService.updateUserProfile(user.id, { nickname: "탈퇴한사용자#1" }),
    ).rejects.toMatchObject({ code: "RESERVED_NICKNAME" });
  });
});

describe("회원 탈퇴 — 생성 요청", () => {
  test("대기 중인 생성 요청은 취소하고 편집 입력 파일을 지운다", async () => {
    const user = await createLocalUser();
    const inputs = await saveEditInputs({
      source: { data: Buffer.from("png"), mimeType: "image/png" },
      references: [],
    });
    const inputDir = join(DB_TEST_UPLOAD_PATH, "job-inputs", inputs.dir);
    const job = await createJobRow({
      userId: user.id,
      kind: ImageJobKind.EDIT,
      model: Model.QWEN_IMAGE_21,
      // Prisma JSON 컬럼은 인터페이스 타입을 받지 않아 평범한 객체로 옮긴다.
      inputs: JSON.parse(JSON.stringify(inputs)),
    });
    expect(existsSync(inputDir)).toBe(true);

    await withdrawalService.withdraw(user.id, { password: PASSWORD });

    const after = await prisma.imageJob.findUniqueOrThrow({
      where: { id: job.id },
    });
    expect(after.status).toBe(ImageJobStatus.CANCELED);
    expect(after.error).toBe(WITHDRAWAL_CANCEL_REASON);
    expect(after.finishedAt).not.toBeNull();
    expect(existsSync(inputDir)).toBe(false);
  });

  test("생성 중인 요청이 있으면 탈퇴하지 않고 대기 요청도 그대로 둔다", async () => {
    const user = await createLocalUser();
    await createJobRow({ userId: user.id, status: ImageJobStatus.RUNNING });
    const pending = await createJobRow({ userId: user.id });

    await expect(
      withdrawalService.withdraw(user.id, { password: PASSWORD }),
    ).rejects.toMatchObject({ code: "ACTIVE_IMAGE_JOB" });

    expect((await userOf(user.id)).deletedAt).toBeNull();
    expect(
      (await prisma.imageJob.findUniqueOrThrow({ where: { id: pending.id } }))
        .status,
    ).toBe(ImageJobStatus.PENDING);
  });
});

describe("탈퇴한 계정에 남은 요청", () => {
  test("탈퇴한 계정의 액세스 토큰은 만료 전이어도 거절한다", async () => {
    const user = await createKakaoUser();
    const cookieStore = cookieStoreWith(user.id);
    await expect(authService.getUserIdFromCookie(cookieStore)).resolves.toBe(
      user.id,
    );

    await withdrawalService.withdraw(user.id, {});

    await expect(
      authService.getUserIdFromCookie(cookieStore),
    ).rejects.toMatchObject({ statusCode: 401, code: "ACCOUNT_NOT_FOUND" });
  });

  test("비용이 0인 모델이어도 탈퇴한 계정으로는 접수되지 않는다", async () => {
    await creditSettingsService.updateCreditSettings({ zImage: 0 });
    const user = await createKakaoUser();
    await withdrawalService.withdraw(user.id, {});

    await expect(
      imageJobService.enqueue({
        userId: user.id,
        model: Model.Z_IMAGE,
        prompt: "바다 위 등대",
        ratio: ImageRatio.RATIO_1_1,
        categorySlugs: [],
      }),
    ).rejects.toMatchObject({ code: "INSUFFICIENT_CREDITS" });
    expect(await activeJobCount(user.id)).toBe(0);
  });

  test("탈퇴와 겹친 프로필 수정은 닉네임·사진을 다시 쓰지 않고 저장한 사진을 지운다", async () => {
    const user = await createKakaoUser();
    await withdrawalService.withdraw(user.id, {});
    const withdrawn = await userOf(user.id);
    // 인증을 통과한 뒤 사진을 저장하는 사이에 탈퇴가 커밋된 상황
    const profileDir = join(DB_TEST_UPLOAD_PATH, "profiles", String(user.id));
    await mkdir(profileDir, { recursive: true });
    await writeFile(join(profileDir, "new.png"), "x");

    await expect(
      authService.updateUserProfile(user.id, {
        nickname: `새닉네임-${randomUUID().slice(0, 8)}`,
        profileImageUrl: `/api/uploads/profiles/${user.id}/new.png`,
      }),
    ).rejects.toMatchObject({ statusCode: 401, code: "ACCOUNT_NOT_FOUND" });

    const after = await userOf(user.id);
    expect(after.nickname).toBe(withdrawn.nickname);
    expect(after.profileImageUrl).toBeNull();
    expect(existsSync(join(profileDir, "new.png"))).toBe(false);
  });

  test("탈퇴한 계정에는 FCM 토큰을 저장하지 않는다", async () => {
    const user = await createKakaoUser();
    await withdrawalService.withdraw(user.id, {});

    await expect(
      fcmService.updateFCMToken(user.id, `token-${randomUUID()}`),
    ).rejects.toMatchObject({ statusCode: 401, code: "ACCOUNT_NOT_FOUND" });
    expect((await userOf(user.id)).fcmToken).toBeNull();
  });

  test("탈퇴한 계정은 출석 크레딧을 받지 않는다", async () => {
    await attendanceService.updateSettings({ enabled: true, rewardPerDay: 50 });
    const user = await createKakaoUser();
    await withdrawalService.withdraw(user.id, {});

    await expect(attendanceService.checkIn(user.id)).rejects.toMatchObject({
      code: "ACCOUNT_NOT_FOUND",
    });
    expect(await creditsOf(user.id)).toBe(0);
    expect(
      await prisma.attendanceCheckIn.count({ where: { userId: user.id } }),
    ).toBe(0);
  });
});

describe("회원 탈퇴 — 동시 요청", () => {
  test("탈퇴를 동시에 두 번 눌러도 한 번만 처리한다", async () => {
    const user = await createKakaoUser();

    const results = await Promise.allSettled([
      withdrawalService.withdraw(user.id, {}),
      withdrawalService.withdraw(user.id, {}),
    ]);

    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
    const [code] = results.map(rejectionCode).filter(Boolean);
    expect(["ALREADY_WITHDRAWN", "USER_NOT_FOUND"]).toContain(code);
  });

  test("탈퇴와 생성 접수가 겹쳐도 탈퇴한 계정에 진행 중인 요청이 남지 않는다", async () => {
    for (let round = 0; round < 8; round += 1) {
      const user = await createKakaoUser();
      await prisma.user.update({
        where: { id: user.id },
        data: { credits: 100 },
      });

      const [withdrawal] = await Promise.allSettled([
        withdrawalService.withdraw(user.id, {}),
        imageJobService.enqueue({
          userId: user.id,
          model: Model.Z_IMAGE,
          prompt: "바다 위 등대",
          ratio: ImageRatio.RATIO_1_1,
          categorySlugs: [],
        }),
      ]);

      const after = await userOf(user.id);
      if (after.deletedAt) {
        expect(await activeJobCount(user.id)).toBe(0);
        expect(after.credits).toBe(0);
      } else {
        expect(withdrawal.status).toBe("rejected");
      }
    }
  });

  test("탈퇴와 워커 가져가기가 겹쳐도 탈퇴한 계정의 요청이 실행되지 않는다", async () => {
    for (let round = 0; round < 8; round += 1) {
      await resetImageJobState();
      const user = await createKakaoUser();
      const job = await createJobRow({ userId: user.id });

      const [withdrawal] = await Promise.allSettled([
        withdrawalService.withdraw(user.id, {}),
        imageJobService.claimNext([Model.Z_IMAGE]),
      ]);

      const after = await userOf(user.id);
      const jobAfter = await prisma.imageJob.findUniqueOrThrow({
        where: { id: job.id },
      });
      if (after.deletedAt) {
        expect(jobAfter.status).toBe(ImageJobStatus.CANCELED);
      } else {
        expect(rejectionCode(withdrawal)).toBe("ACTIVE_IMAGE_JOB");
        expect(jobAfter.status).toBe(ImageJobStatus.RUNNING);
      }
    }
  });
});
