import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { ApiError } from "@/lib/errors/AppError";
import {
  AUTH_COOKIE_OPTIONS,
  SOCIAL_SIGNUP_COOKIE,
  SOCIAL_SIGNUP_COOKIE_PATH,
  SOCIAL_SIGNUP_TOKEN_TYPE,
  SOCIAL_SIGNUP_TTL_SECONDS,
} from "@/constants/auth.constants";
import { canReceiveNoticeEmail } from "@/lib/user/email";
import {
  authService,
  type SocialProfile,
  type SocialProvider,
} from "./authService";

const PROVIDERS: ReadonlySet<string> = new Set<SocialProvider>([
  "kakao",
  "google",
]);

// 401로 두면 FetchUtil이 로그인 만료로 보고 토큰 갱신을 시도한다. 로그인과 상관없는 일이라 410으로 둔다.
const expiredError = () =>
  new ApiError(
    "가입 정보가 없거나 만료되었습니다. 처음부터 다시 시작해주세요.",
    410,
    "SOCIAL_SIGNUP_EXPIRED",
  );

/** 가입 전 소셜 프로필을 서명한다. 원문은 이 사람의 브라우저(HttpOnly 쿠키)에만 둔다. */
export function signPendingSocialProfile(profile: SocialProfile): string {
  return jwt.sign(
    { type: SOCIAL_SIGNUP_TOKEN_TYPE, ...profile },
    process.env.JWT_SECRET as string,
    { expiresIn: SOCIAL_SIGNUP_TTL_SECONDS },
  );
}

const isNullableString = (value: unknown): value is string | null =>
  value === null || typeof value === "string";

/** 서명을 확인한 프로필. 만료·위조·다른 용도의 토큰이거나 값 모양이 맞지 않으면 null이다. */
export function verifyPendingSocialProfile(
  token: string,
): SocialProfile | null {
  let payload: unknown;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET as string);
  } catch {
    return null;
  }
  if (typeof payload !== "object" || payload === null) return null;
  const { type, provider, providerId, email, name, profileImageUrl } =
    payload as Record<string, unknown>;
  if (
    type !== SOCIAL_SIGNUP_TOKEN_TYPE ||
    typeof provider !== "string" ||
    !PROVIDERS.has(provider) ||
    typeof providerId !== "string" ||
    !providerId ||
    typeof email !== "string" ||
    !email ||
    !isNullableString(name) ||
    !isNullableString(profileImageUrl)
  ) {
    return null;
  }
  return {
    provider: provider as SocialProvider,
    providerId,
    email,
    name,
    profileImageUrl,
  };
}

/**
 * 소셜(카카오·Google)로 처음 들어온 사람은 콜백에서 바로 계정을 만들지 않고, 약관 동의 화면에서 동의를 받은 뒤
 * 만든다. 그 사이 프로필은 서명한 단기 쿠키에 둔다. 서버에 따로 저장하지 않으므로 동의하지 않고 떠나면
 * 개인정보가 남지 않는다.
 */
export const socialSignupService = {
  /** 콜백에서 가입 전 프로필을 쿠키에 둔다. */
  async hold(profile: SocialProfile): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(SOCIAL_SIGNUP_COOKIE, signPendingSocialProfile(profile), {
      ...AUTH_COOKIE_OPTIONS,
      path: SOCIAL_SIGNUP_COOKIE_PATH,
      maxAge: SOCIAL_SIGNUP_TTL_SECONDS,
    });
  },

  async read(): Promise<SocialProfile | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(SOCIAL_SIGNUP_COOKIE)?.value;
    return token ? verifyPendingSocialProfile(token) : null;
  },

  /**
   * 동의 화면에 보여 줄 값. 이메일 원문은 보내지 않고 안내 메일 항목을 보일지만 알린다.
   * 기다리는 가입이 없으면 null이다. 화면이 뜰 때 부르므로 오류로 두지 않는다(Discord 에러 채널에 쌓인다).
   */
  async pending(): Promise<{
    provider: SocialProvider;
    name: string | null;
    canReceiveEmail: boolean;
  } | null> {
    const profile = await this.read();
    if (!profile) return null;
    return {
      provider: profile.provider,
      name: profile.name,
      canReceiveEmail: canReceiveNoticeEmail(profile.email),
    };
  },

  /** 동의를 받아 계정을 만들고 로그인시킨다. 쿠키는 가입한 뒤에 지운다. 실패하면 남겨 두어 다시 시도할 수 있다. */
  async complete(body: unknown) {
    const profile = await this.read();
    if (!profile) throw expiredError();
    const consent =
      typeof body === "object" && body !== null
        ? (body as { consent?: unknown }).consent
        : undefined;
    const user = await authService.signUpWithSocial(profile, consent);
    // 경로를 정해 구운 쿠키는 같은 경로로 덮어야 지워진다. 빈 값과 maxAge 0으로 덮는다.
    const cookieStore = await cookies();
    cookieStore.set(SOCIAL_SIGNUP_COOKIE, "", {
      ...AUTH_COOKIE_OPTIONS,
      path: SOCIAL_SIGNUP_COOKIE_PATH,
      maxAge: 0,
    });
    return user;
  },
};
