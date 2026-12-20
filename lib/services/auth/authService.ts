import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { identifySentryUser } from "@/lib/sentry/user";
import { ApiError } from "@/lib/errors/AppError";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { User } from "@/lib/generated/prisma";
import { writeFile, mkdir, unlink } from "fs/promises";
import { join } from "path";
import {
  emailVerificationService,
  type VerificationDispatchResult,
} from "@/lib/services/auth/emailVerificationService";
import { refreshTokenService } from "@/lib/services/auth/refreshTokenService";
import { trustedBrowser } from "@/lib/services/auth/trustedBrowser";
import { creditService } from "@/lib/services/credit/creditService";
import {
  passwordAttemptService,
  type AttemptOrigin,
} from "@/lib/services/auth/passwordAttemptService";
import {
  rateLimiter,
  waitText,
  type RateLimitEntry,
} from "@/lib/rateLimit/rateLimiter";
import { isReservedNickname } from "@/lib/user/withdrawn";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  AUTH_ATTEMPT_LIMITS,
  AUTH_COOKIE_OPTIONS,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
} from "@/constants/auth.constants";
import {
  NICKNAME_LENGTH_MESSAGE,
  isNicknameLengthValid,
  nicknameChangeError,
  numberedNickname,
  socialNicknameCandidate,
} from "@/lib/user/nickname";
import { nextEmailNoticeAgreedAt, readSignupConsent } from "@/lib/user/consent";
import { canReceiveNoticeEmail } from "@/lib/user/email";
import { LEGAL_VERSION } from "@/constants/legal.constants";

interface CreateUserData {
  email: string;
  password: string;
  nickname: string;
  // 가입 화면의 약관 동의 값(SignupConsent). 본문 JSON 그대로라 모양을 readSignupConsent로 확인한다.
  consent?: unknown;
}

export type SocialProvider = "kakao" | "google";

/**
 * 소셜 계정에서 받아 가입에 쓰는 값. 약관 동의를 받을 때까지 서명한 쿠키에 둔다(socialSignupService).
 * 이 값만으로 계정을 만들므로 콜백이 확인을 마친 것(Google은 이메일 인증)만 담는다.
 */
export interface SocialProfile {
  provider: SocialProvider;
  /** 카카오 회원번호 또는 Google 계정 ID(ID 토큰의 sub) */
  providerId: string;
  email: string;
  /** 계정 이름. 닉네임 규칙에 맞지 않으면 가입할 때 기본 이름으로 바꾼다. */
  name: string | null;
  profileImageUrl: string | null;
}

// 계정 이름을 닉네임으로 쓸 수 없을 때 붙이는 이름. 가입 전 사용자에게 보이는 기본 닉네임이다.
const SOCIAL_NICKNAME_PREFIX: Record<SocialProvider, string> = {
  kakao: "카카오",
  google: "구글",
};

interface LoginDTO {
  email: string;
  password: string;
}

type PublicUser = Omit<User, "password" | "fcmToken" | "creditLedgerStartedAt">;
type SessionUser = PublicUser & { refreshExpiresAt: Date };

/** 비밀번호·FCM 토큰 등 민감 정보를 제외한 공개용 사용자 정보를 반환한다. */
function toPublicUser(user: User): PublicUser {
  // creditLedgerStartedAt은 크레딧 원장의 내부 표시라 화면에 보낼 이유가 없다.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { password, fcmToken, creditLedgerStartedAt, ...publicUser } = user;
  return publicUser;
}

type CookieStore = Awaited<ReturnType<typeof cookies>>;

// type을 넣어 두어야 다른 용도로 서명한 JWT가 액세스 토큰으로 통과하지 않는다.
function signAccessToken(userId: number): string {
  return jwt.sign(
    { userId, type: "access" },
    process.env.JWT_SECRET as string,
    { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
  );
}

function setAccessTokenCookie(cookieStore: CookieStore, userId: number) {
  cookieStore.set(ACCESS_TOKEN_COOKIE, signAccessToken(userId), {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });
}

interface RegisterResult extends VerificationDispatchResult {
  user: PublicUser;
}

// 없는 이메일과 틀린 비밀번호를 같은 응답으로 돌려준다. 다르면 로그인 화면으로 가입된 이메일을 골라낼 수 있다.
// 가입 여부는 다른 경로로 여전히 알 수 있다. 가입("이미 사용 중인 이메일입니다."), 인증 메일 재발송(404),
// 카카오 계정 안내, 계정 잠금(429는 있는 계정에만 난다), 응답 시간(없는 이메일은 bcrypt를 건너뛴다)이 그렇다.
const invalidCredentialsError = () =>
  new ApiError(
    "이메일 또는 비밀번호가 올바르지 않습니다.",
    400,
    "INVALID_CREDENTIALS",
  );

function consumeOrThrow(
  entries: RateLimitEntry[],
  message: (wait: string) => string,
) {
  const result = rateLimiter.consume(entries);
  if (!result.ok) {
    throw new ApiError(
      message(waitText(result.retryAfterMs)),
      429,
      "TOO_MANY_ATTEMPTS",
    );
  }
}

/**
 * 가입 동의를 확인하고 User에 남길 값을 만든다. 필수 항목(만 14세 이상, 이용약관, 개인정보 수집·이용)이
 * 하나라도 빠지면 계정을 만들지 않는다. 시각은 화면이 보낸 값이 아니라 서버가 받은 때로 남긴다.
 * 안내 메일은 받을 수 있는 주소일 때만 동의로 남긴다(카카오 자리 표시 주소는 가입한 사람의 주소가 아니다).
 */
function signupConsentData(value: unknown, email: string, now = new Date()) {
  const consent = readSignupConsent(value);
  if (!consent) {
    throw new ApiError(
      "필수 약관에 모두 동의해주세요.",
      400,
      "CONSENT_REQUIRED",
    );
  }
  return {
    termsAgreedAt: now,
    termsVersion: LEGAL_VERSION,
    emailNoticeAgreedAt:
      consent.emailNotice && canReceiveNoticeEmail(email) ? now : null,
  };
}

/**
 * 같은 이메일로 이미 가입한 계정이 있으면 소셜로 새 계정을 만들지 않고, 그 계정에 자동으로 잇지도 않는다.
 * 인증하지 않은 로컬 계정이면 남이 미리 가입해 둔 계정일 수 있어서다.
 */
async function assertSocialEmailAvailable(email: string) {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) throw emailTakenError();
}

const emailTakenError = (options?: ErrorOptions) =>
  new ApiError(
    "다른 방법으로 가입된 이메일입니다.",
    409,
    "EMAIL_ALREADY_EXISTS",
    options,
  );

// 소셜 가입에서 고른 닉네임을 그 사이 다른 가입이 가져가면 다음 번호로 다시 만든다. 그만큼 동시에 겹치는 일은 없다.
const SOCIAL_NICKNAME_RETRIES = 3;

const isUniqueConflict = (error: unknown) =>
  typeof error === "object" &&
  error !== null &&
  (error as { code?: unknown }).code === "P2002";

/** 아직 아무도 쓰지 않는 첫 닉네임 후보(`이름`, `이름_1`, `이름_2` …) */
async function firstFreeNickname(base: string): Promise<string> {
  let nickname = base;
  for (
    let n = 1;
    await prisma.user.findFirst({
      where: { nickname },
      select: { id: true },
    });
    n++
  ) {
    nickname = numberedNickname(base, n);
  }
  return nickname;
}

/** 가입 폼(schemas/auth.ts)과 같은 길이 규칙. 폼을 거치지 않은 요청도 같은 규칙으로 막는다. */
function assertNicknameLength(nickname: string) {
  if (!isNicknameLengthValid(nickname)) {
    throw new ApiError(NICKNAME_LENGTH_MESSAGE, 400, "INVALID_NICKNAME_LENGTH");
  }
}

export const authService = {
  async validateRegisterData(data: CreateUserData): Promise<void> {
    // 요청 본문 JSON이 그대로 들어오므로 타입 선언과 달리 본문이 null이거나 값이 문자열이 아닐 수 있다.
    // 배열 email은 정규식을, 숫자 password는 길이 검사를 통과해 Prisma·bcrypt에서 500이 되므로 여기서 막는다.
    const { email, password, nickname } = (data ?? {}) as Partial<
      Record<keyof CreateUserData, unknown>
    >;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof nickname !== "string" ||
      !email ||
      !password ||
      !nickname
    ) {
      throw new ApiError(
        "이메일, 비밀번호, 닉네임은 필수 입력 항목입니다.",
        400,
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new ApiError("유효한 이메일 주소를 입력해주세요.", 400);
    }

    if (password.length < 6) {
      throw new ApiError("비밀번호는 최소 6자 이상이어야 합니다.", 400);
    }

    assertNicknameLength(nickname);

    if (isReservedNickname(nickname)) {
      throw new ApiError(
        "사용할 수 없는 닉네임입니다.",
        400,
        "RESERVED_NICKNAME",
      );
    }
  },

  async checkExistingUser(email: string, nickname: string): Promise<void> {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });
    if (existingUser) {
      throw new ApiError("이미 사용 중인 이메일입니다.", 409);
    }

    const existingNickname = await prisma.user.findFirst({
      where: { nickname },
    });
    if (existingNickname) {
      throw new ApiError("이미 사용 중인 닉네임입니다.", 409);
    }
  },

  async register(
    data: CreateUserData,
    baseUrl: string,
    ip: string | null,
  ): Promise<RegisterResult> {
    // 데이터 검증. 동의 확인도 형식 검사라 아래 IP 제한보다 먼저 한다(400은 세지 않는다).
    await this.validateRegisterData(data);
    const consentData = signupConsentData(data.consent, data.email);

    // 중복 확인(409로 가입 여부가 드러난다)·bcrypt·메일 발송보다 먼저 센다. 성공이 곧 메일 발송이라 되돌리지 않는다.
    if (ip) {
      consumeOrThrow(
        [{ rule: AUTH_ATTEMPT_LIMITS.registerPerIp, key: `register-ip:${ip}` }],
        (wait) => `가입 요청이 너무 많습니다. ${wait} 뒤에 다시 시도해주세요.`,
      );
    }

    // 기존 사용자 확인
    await this.checkExistingUser(data.email, data.nickname);

    // 비밀번호 해싱
    const hashedPassword = await hash(data.password, 12);

    // 사용자 생성. 본문을 펼쳐 넣으면 role·provider·credits·kakaoId 같은 필드와
    // 관계 필드의 중첩 쓰기까지 그대로 저장되므로, 가입 폼에서 받는 값만 골라 넣는다.
    // 가입 지급(스키마 기본 크레딧)은 같은 트랜잭션에서 원장에 남긴다.
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: data.email,
          nickname: data.nickname,
          password: hashedPassword,
          emailVerified: false,
          ...consentData,
        },
      });
      await creditService.recordSignupBonus(tx, created);
      return created;
    });

    const verification = await emailVerificationService.sendVerificationEmail(
      user,
      baseUrl,
    );

    // 비밀번호·FCM 토큰을 제외한 사용자 정보 반환
    return {
      ...verification,
      user: toPublicUser(user),
    };
  },

  async validateLoginData(data: LoginDTO): Promise<void> {
    const { email, password } = data;

    if (!email || !password) {
      throw new ApiError("이메일과 비밀번호는 필수 입력 항목입니다.", 400);
    }
  },

  async checkEmailAndPassword(
    email: string,
    password: string,
    origin: AttemptOrigin,
  ): Promise<User> {
    const ipRule = AUTH_ATTEMPT_LIMITS.loginFailuresPerIp;
    const ipKey = origin.ip && `login-ip:${origin.ip}`;
    if (ipKey) {
      consumeOrThrow(
        [{ rule: ipRule, key: ipKey }],
        (wait) =>
          `로그인 시도가 너무 많습니다. ${wait} 뒤에 다시 시도해주세요.`,
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw invalidCredentialsError();
    }

    // 소셜 로그인으로 가입한 계정은 비밀번호가 없다. 어느 버튼을 눌러야 하는지 알려 준다.
    if (!user.password) {
      throw user.provider === "google"
        ? new ApiError(
            "Google 로그인으로 가입된 계정입니다. Google 로그인을 사용해주세요.",
            400,
            "GOOGLE_ACCOUNT",
          )
        : new ApiError(
            "카카오 로그인으로 가입된 계정입니다. 카카오 로그인을 사용해주세요.",
            400,
            "KAKAO_ACCOUNT",
          );
    }

    const isPasswordValid = await passwordAttemptService.verify(
      { id: user.id, password: user.password },
      password,
      origin,
      trustedBrowser.proofFrom(await cookies()),
    );

    if (!isPasswordValid) {
      throw invalidCredentialsError();
    }

    // IP 제한은 실패만 센다.
    if (ipKey) rateLimiter.refund(ipRule, ipKey);

    if (user.provider === "local" && !user.emailVerified) {
      throw new ApiError(
        "이메일 인증이 완료되지 않았습니다. 받은 편지함을 확인하거나 인증 메일을 다시 요청해주세요.",
        403,
        "EMAIL_NOT_VERIFIED",
      );
    }

    return user;
  },

  /**
   * 로그인 세션을 만들고 두 토큰을 쿠키에 넣는다. 리프레시 토큰 만료 시각을 돌려준다.
   * 이 브라우저가 이 계정을 기억하게 해, 로그아웃한 뒤에도 이 브라우저의 비밀번호 실패는 신뢰 칸에 센다.
   */
  async issueSession(userId: number): Promise<Date> {
    const { token, expiresAt } = await refreshTokenService.issue(userId);

    const cookieStore = await cookies();
    setAccessTokenCookie(cookieStore, userId);
    cookieStore.set(REFRESH_TOKEN_COOKIE, token, {
      ...AUTH_COOKIE_OPTIONS,
      maxAge: REFRESH_TOKEN_TTL_SECONDS,
    });
    trustedBrowser.remember(cookieStore, userId);

    return expiresAt;
  },

  async findUserByEmail(email: string) {
    return await prisma.user.findUnique({
      where: { email },
    });
  },

  async findUserById(id: number) {
    return await prisma.user.findUnique({
      where: { id },
    });
  },

  async verifyTokenAndGetUserId(token: string): Promise<number> {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as {
        userId: number;
        type?: string;
      };
      if (decoded.type === "access") return decoded.userId;
    } catch {
      // 아래에서 같은 오류로 처리한다.
    }
    throw new ApiError("유효하지 않은 토큰입니다.", 401, "INVALID_TOKEN");
  },

  async getUserIdFromCookie(cookieStore: CookieStore): Promise<number> {
    const accessToken = cookieStore.get(ACCESS_TOKEN_COOKIE)?.value;

    if (!accessToken) {
      throw new ApiError("액세스 토큰이 없습니다.", 401, "NO_ACCESS_TOKEN");
    }

    const userId = await this.verifyTokenAndGetUserId(accessToken);

    // 액세스 토큰은 서명만 보므로 탈퇴한 뒤에도 만료 전까지 통과한다. 다른 기기에 남은 토큰으로
    // 탈퇴한 계정에 닉네임을 다시 쓰거나 출석 크레딧을 받지 못하게, 여기서 계정 행을 한 번 본다(PK 조회).
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { deletedAt: true },
    });
    if (!user || user.deletedAt) {
      throw new ApiError(
        "탈퇴했거나 없는 계정입니다.",
        401,
        "ACCOUNT_NOT_FOUND",
      );
    }

    identifySentryUser(userId);
    return userId;
  },

  /**
   * 리프레시 토큰이 DB에 살아 있으면 액세스 토큰만 새로 발급한다.
   * 리프레시 토큰은 바꾸지 않으므로(회전 없음) 동시에 여러 번 불려도 결과가 같다.
   * 이 브라우저도 기억한다. 신뢰 쿠키가 생기기 전에 로그인한 세션이 다음 갱신 때 쿠키를 받는다.
   */
  async refreshAccessToken(refreshToken: string): Promise<{ userId: number }> {
    // 행이 있으면 사용자도 있다(onDelete: Cascade).
    const userId = await refreshTokenService.findUserId(refreshToken);
    if (userId === null) {
      throw new ApiError(
        "유효하지 않은 리프레시 토큰입니다.",
        401,
        "INVALID_REFRESH_TOKEN",
      );
    }

    const cookieStore = await cookies();
    setAccessTokenCookie(cookieStore, userId);
    trustedBrowser.remember(cookieStore, userId);
    return { userId };
  },

  async tryGetUserFromCookieOrRefresh(
    cookieStore: CookieStore,
  ): Promise<number | undefined> {
    try {
      return await this.getUserIdFromCookie(cookieStore);
    } catch {
      // 액세스 토큰 만료/오류 시 리프레시 시도
      try {
        const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
        if (refreshToken) {
          const { userId } = await this.refreshAccessToken(refreshToken);
          identifySentryUser(userId);
          return userId;
        }
      } catch {
        // 리프레시 실패 시 무시 (비로그인 상태)
      }
    }
    return undefined;
  },

  async login(
    email: string,
    password: string,
    origin: AttemptOrigin,
  ): Promise<PublicUser & { refreshExpiresAt: Date }> {
    // 로그인 데이터 검증
    await this.validateLoginData({ email, password });

    // 이메일과 비밀번호 확인
    const user = await this.checkEmailAndPassword(email, password, origin);

    const refreshExpiresAt = await this.issueSession(user.id);
    // 비밀번호·FCM 토큰을 제외한 사용자 정보 반환
    return { ...toPublicUser(user), refreshExpiresAt };
  },

  async resendVerificationEmail(
    email: string,
    baseUrl: string,
    ip: string | null,
  ) {
    if (!email) {
      throw new ApiError("이메일을 입력해주세요.", 400, "EMAIL_REQUIRED");
    }

    if (ip) {
      consumeOrThrow(
        [{ rule: AUTH_ATTEMPT_LIMITS.resendPerIp, key: `resend-ip:${ip}` }],
        (wait) =>
          `인증 메일 요청이 너무 많습니다. ${wait} 뒤에 다시 요청해주세요.`,
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new ApiError(
        "가입된 이메일을 찾을 수 없습니다.",
        404,
        "USER_NOT_FOUND",
      );
    }

    if (user.provider !== "local") {
      throw new ApiError(
        "소셜 로그인 계정은 이메일 인증 재발송 대상이 아닙니다.",
        400,
        "SOCIAL_ACCOUNT",
      );
    }

    if (user.emailVerified) {
      throw new ApiError(
        "이미 이메일 인증이 완료된 계정입니다.",
        400,
        "EMAIL_ALREADY_VERIFIED",
      );
    }

    // 조회 뒤 await 없이 세므로 동시에 누른 요청 중 하나만 메일을 보낸다. 발송이 실패해도 되돌리지 않는다.
    consumeOrThrow(
      AUTH_ATTEMPT_LIMITS.resendPerAccount.map((rule) => ({
        rule,
        key: `resend-user:${user.id}`,
      })),
      (wait) => `인증 메일은 ${wait} 뒤에 다시 요청할 수 있습니다.`,
    );

    return emailVerificationService.sendVerificationEmail(user, baseUrl);
  },

  async logout(): Promise<void> {
    const cookieStore = await cookies();

    // DB의 세션을 지워야 쿠키를 복사해 간 쪽도 다음 리프레시에서 막힌다.
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;
    if (refreshToken) await refreshTokenService.revoke(refreshToken);

    // 신뢰 브라우저 쿠키는 지우지 않는다. 로그아웃한 뒤의 로그인이 바로 그 쿠키가 필요한 때다.
    cookieStore.delete(ACCESS_TOKEN_COOKIE);
    cookieStore.delete(REFRESH_TOKEN_COOKIE);
  },

  async saveProfileImageToFileSystem(
    file: File,
    userId: number,
  ): Promise<string> {
    try {
      // File 객체에서 ArrayBuffer로 변환
      const arrayBuffer = await file.arrayBuffer();
      const imageBuffer = Buffer.from(arrayBuffer);

      // 파일 확장자 추출 (원본 파일의 확장자 사용)
      const fileExtension = file.name.split(".").pop()?.toLowerCase() || "png";

      // 지원되는 이미지 형식인지 확인
      const allowedExtensions = ["jpg", "jpeg", "png", "gif", "webp"];
      if (!allowedExtensions.includes(fileExtension)) {
        throw new ApiError(
          "지원되지 않는 이미지 형식입니다. (jpg, jpeg, png, gif, webp만 지원)",
          400,
        );
      }

      // 파일 크기 확인 (5MB 제한)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        throw new ApiError("파일 크기는 5MB를 초과할 수 없습니다.", 400);
      }

      // 프로필 이미지 저장할 디렉토리 생성 (환경 변수 우선, 기본값 process.cwd()/uploads)
      const uploadBaseDir =
        process.env.UPLOAD_PATH || join(process.cwd(), "uploads");
      const uploadDir = join(uploadBaseDir, "profiles", userId.toString());
      await mkdir(uploadDir, { recursive: true });

      // 파일명 생성 (timestamp + random string + 원본 확장자)
      const timestamp = Date.now();
      const randomString = Math.random().toString(36).substring(2, 15);
      const fileName = `profile_${timestamp}_${randomString}.${fileExtension}`;
      const filePath = join(uploadDir, fileName);

      // 파일 저장
      await writeFile(filePath, imageBuffer);

      // API 라우트를 통한 접근 경로 반환
      return `/api/uploads/profiles/${userId}/${fileName}`;
    } catch (error) {
      console.error("Error saving profile image to file system:", error);
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(
        "프로필 이미지 파일 저장에 실패했습니다.",
        500,
        undefined,
        { cause: error },
      );
    }
  },

  async getCreditById(userId: number): Promise<{ credits: number }> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        credits: true,
      },
    });
    if (!user) {
      throw new ApiError("사용자를 찾을 수 없습니다.", 404, "USER_NOT_FOUND");
    }
    return user;
  },

  async getUserInfoById(userId: number): Promise<PublicUser> {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new ApiError("사용자를 찾을 수 없습니다.", 400, "USER_NOT_FOUND");
    }
    return toPublicUser(user);
  },

  /**
   * 카카오 계정으로 로그인한다. 이미 가입한 카카오 계정이면 세션을 열어 사용자를 돌려주고,
   * 처음 들어온 계정이면 만들지 않고 null을 돌려준다. 약관 동의를 받은 뒤 signUpWithSocial로 만든다.
   * 같은 이메일로 다른 방법으로 가입한 계정이 있으면 동의 화면으로 보내기 전에 409로 알린다.
   */
  async loginWithKakao(profile: SocialProfile): Promise<SessionUser | null> {
    const { providerId: kakaoId, email } = profile;

    // 입력 데이터 검증
    if (profile.provider !== "kakao" || !kakaoId || !email) {
      throw new ApiError(
        "카카오 로그인 정보가 올바르지 않습니다.",
        400,
        "INVALID_KAKAO_DATA",
      );
    }

    const user = await prisma.user.findUnique({
      where: { kakaoId },
    });
    if (!user) {
      await assertSocialEmailAvailable(email);
      return null;
    }

    const refreshExpiresAt = await this.issueSession(user.id);
    // 비밀번호를 제외한 사용자 정보 반환
    return { ...toPublicUser(user), refreshExpiresAt };
  },

  /**
   * 구글 계정으로 로그인한다. 계정은 이메일이 아니라 googleId(ID 토큰의 sub)로 찾는다. 이메일은 구글 계정에서
   * 바뀔 수 있고, 탈퇴하면 googleId를 비우므로 같은 계정으로 다시 오면 새 계정이 된다.
   * 처음 온 계정이면 만들지 않고 null을 돌려준다. 약관 동의를 받은 뒤 signUpWithSocial로 만든다.
   * 가입시킬 수 없는 계정(이메일 미인증, 같은 이메일의 다른 방식 계정)은 동의 화면으로 보내기 전에 알린다.
   */
  async loginWithGoogle(data: {
    googleId: string;
    email: string;
    emailVerified: boolean;
    name: string | null;
    profileImageUrl: string | null;
  }): Promise<SessionUser | null> {
    const { googleId, email, emailVerified } = data;

    if (!googleId || !email) {
      throw new ApiError(
        "Google 로그인 정보가 올바르지 않습니다.",
        400,
        "INVALID_GOOGLE_DATA",
      );
    }

    const user = await prisma.user.findUnique({ where: { googleId } });
    if (user) {
      const refreshExpiresAt = await this.issueSession(user.id);
      return { ...toPublicUser(user), refreshExpiresAt };
    }

    // 이메일은 계정마다 하나라 가입 여부를 가르는 데 쓴다. Google이 주인을 확인한 주소만 받는다.
    if (!emailVerified) {
      throw new ApiError(
        "이메일 인증을 마친 Google 계정만 사용할 수 있습니다.",
        400,
        "GOOGLE_EMAIL_NOT_VERIFIED",
      );
    }
    await assertSocialEmailAvailable(email);
    return null;
  },

  /**
   * 약관 동의 화면에서 동의를 받아 소셜(카카오·Google) 계정을 만들고 로그인시킨다.
   * 프로필은 콜백이 서명해 둔 쿠키에서 온다(socialSignupService).
   */
  async signUpWithSocial(
    profile: SocialProfile,
    consent: unknown,
  ): Promise<SessionUser> {
    const { provider, providerId, email, name, profileImageUrl } = profile;
    const consentData = signupConsentData(consent, email);

    // 동의 화면에 머무는 동안 같은 이메일로 가입됐을 수 있어 다시 본다.
    await assertSocialEmailAvailable(email);

    // 계정 이름이 규칙(2~50자, 탈퇴 표시 이름 아님)에 맞지 않으면 "카카오_<회원번호>"·"구글_<sub>"을 쓰고,
    // 겹치면 뒤에 번호를 붙인다.
    const base = socialNicknameCandidate(
      name,
      `${SOCIAL_NICKNAME_PREFIX[provider]}_${providerId}`,
    );
    const providerIdWhere =
      provider === "kakao" ? { kakaoId: providerId } : { googleId: providerId };

    let user: User | null = null;
    for (let attempt = 0; !user; attempt++) {
      try {
        const nickname = await firstFreeNickname(base);
        // 시도마다 트랜잭션 하나다. 유니크 충돌(P2002)은 그대로 아래로 나와 무엇이 겹쳤는지 가른다.
        // 가입 지급(스키마 기본 크레딧)은 같은 트랜잭션에서 원장에 남긴다.
        user = await prisma.$transaction(async (tx) => {
          const created = await tx.user.create({
            data: {
              email,
              nickname,
              ...providerIdWhere,
              provider,
              emailVerified: true,
              emailVerifiedAt: new Date(),
              password: null, // 소셜 로그인은 비밀번호 없음
              profileImageUrl,
              ...consentData,
            },
          });
          await creditService.recordSignupBonus(tx, created);
          return created;
        });
      } catch (error) {
        if (!isUniqueConflict(error)) throw error;
        // 확인한 뒤 만들기 전에 다른 가입이 끼어들었다. DB는 먼저 검사한 유니크 인덱스 하나만 알려 주고,
        // 같은 계정으로 두 요청이 겹치면 ID·이메일·닉네임이 한꺼번에 겹치므로 무엇이 생겼는지 다시 조회해 가른다.
        // 동의 버튼을 두 번 눌렀다: 먼저 만든 계정이 있으니 다시 로그인하면 된다.
        if (await prisma.user.findUnique({ where: providerIdWhere })) {
          throw new ApiError(
            "이미 가입된 계정입니다. 다시 로그인해주세요.",
            409,
            "SOCIAL_ALREADY_REGISTERED",
            { cause: error },
          );
        }
        // 같은 이메일로 다른 방식 가입이 끝났다. 동의 화면으로 보내기 전에 막는 경우와 같게 알린다.
        if (await prisma.user.findUnique({ where: { email } })) {
          throw emailTakenError({ cause: error });
        }
        // 남은 유니크 칸은 닉네임이다. 고른 닉네임을 다른 가입이 가져갔으니 다음 후보로 다시 만든다.
        if (attempt >= SOCIAL_NICKNAME_RETRIES) throw error;
      }
    }

    const refreshExpiresAt = await this.issueSession(user.id);
    return { ...toPublicUser(user), refreshExpiresAt };
  },
  async deleteProfileImage(imageUrl: string): Promise<void> {
    try {
      // /api/uploads/profiles/... 형식인지 확인
      const uploadPathPrefix = "/api/uploads/profiles/";
      if (!imageUrl.startsWith(uploadPathPrefix)) {
        return;
      }

      // 파일명 추출
      const relativePath = imageUrl.substring(uploadPathPrefix.length); // userId/filename

      const uploadBaseDir =
        process.env.UPLOAD_PATH || join(process.cwd(), "uploads");
      const filePath = join(uploadBaseDir, "profiles", relativePath);

      // 파일 삭제
      await unlink(filePath).catch((error) => {
        // 파일이 없는 경우는 무시
        if (error.code !== "ENOENT") {
          console.error("Failed to delete old profile image:", error);
        }
      });
    } catch (error) {
      console.error("Error in deleteProfileImage:", error);
    }
  },

  async updateUserProfile(
    userId: number,
    data: {
      nickname?: string;
      profileImageUrl?: string;
      // 서비스 안내 메일 수신. 보내지 않으면 그대로 둔다.
      emailNoticeAgreed?: boolean;
    },
  ): Promise<PublicUser> {
    // 라우트는 폼 값을 그대로 넘기므로 파일 같은 문자열이 아닌 값이 올 수 있다.
    if (data.nickname !== undefined && typeof data.nickname !== "string") {
      throw new ApiError("닉네임 형식이 올바르지 않습니다.", 400);
    }

    // 프로필 수정 화면은 바꾸지 않은 닉네임도 늘 같이 보낸다. 카카오 가입은 길이 검사 없이 닉네임을 저장하므로
    // 2~50자를 벗어난 기존 계정이 있고, 이들이 사진만 바꿀 때 막히지 않게 길이는 닉네임을 바꿀 때만 본다.
    // 기존 이미지 삭제에도 이 조회를 쓴다.
    const currentUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        profileImageUrl: true,
        nickname: true,
        email: true,
        emailNoticeAgreedAt: true,
      },
    });
    const lengthError = data.nickname
      ? nicknameChangeError(data.nickname, currentUser?.nickname)
      : null;
    if (lengthError) {
      throw new ApiError(lengthError, 400, "INVALID_NICKNAME_LENGTH");
    }

    if (data.nickname && isReservedNickname(data.nickname)) {
      throw new ApiError(
        "사용할 수 없는 닉네임입니다.",
        400,
        "RESERVED_NICKNAME",
      );
    }

    // 닉네임 중복 확인 (본인 닉네임 제외)
    if (data.nickname) {
      const existingUser = await prisma.user.findFirst({
        where: {
          nickname: data.nickname,
          NOT: {
            id: userId,
          },
        },
      });

      if (existingUser) {
        throw new ApiError(
          "이미 사용 중인 닉네임입니다.",
          409,
          "NICKNAME_EXISTS",
        );
      }
    }

    if (
      currentUser?.profileImageUrl &&
      data.profileImageUrl &&
      currentUser.profileImageUrl !== data.profileImageUrl
    ) {
      // 기존 이미지가 있고, 새 이미지로 변경되는 경우 기존 이미지 삭제
      await this.deleteProfileImage(currentUser.profileImageUrl);
    }

    // deletedAt 조건: 사진을 올리는 동안 다른 기기에서 탈퇴가 커밋되면, 익명화한 행에
    // 닉네임·사진을 다시 쓰지 않는다. 탈퇴 쪽 폴더 삭제는 이미 지나갔으므로 방금 저장한 사진도 지운다.
    const { count } = await prisma.user.updateMany({
      where: { id: userId, deletedAt: null },
      data: {
        ...(data.nickname && { nickname: data.nickname }),
        ...(data.profileImageUrl && { profileImageUrl: data.profileImageUrl }),
        ...(data.emailNoticeAgreed !== undefined &&
          currentUser && {
            emailNoticeAgreedAt: nextEmailNoticeAgreedAt({
              current: currentUser.emailNoticeAgreedAt,
              agreed: data.emailNoticeAgreed,
              canReceive: canReceiveNoticeEmail(currentUser.email),
              now: new Date(),
            }),
          }),
      },
    });
    if (count !== 1) {
      if (data.profileImageUrl) {
        await this.deleteProfileImage(data.profileImageUrl);
      }
      throw new ApiError(
        "탈퇴했거나 없는 계정입니다.",
        401,
        "ACCOUNT_NOT_FOUND",
      );
    }

    const updatedUser = await prisma.user.findUniqueOrThrow({
      where: { id: userId },
    });
    return toPublicUser(updatedUser);
  },
};
