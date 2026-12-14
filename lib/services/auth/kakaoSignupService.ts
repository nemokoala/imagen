import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { ApiError } from "@/lib/errors/AppError";
import {
  AUTH_COOKIE_OPTIONS,
  KAKAO_SIGNUP_COOKIE,
  KAKAO_SIGNUP_COOKIE_PATH,
  KAKAO_SIGNUP_TOKEN_TYPE,
  KAKAO_SIGNUP_TTL_SECONDS,
} from "@/constants/auth.constants";
import { canReceiveNoticeEmail } from "@/lib/user/email";
import { authService, type KakaoProfile } from "./authService";

// 401로 두면 FetchUtil이 로그인 만료로 보고 토큰 갱신을 시도한다. 로그인과 상관없는 일이라 410으로 둔다.
const expiredError = () =>
  new ApiError(
    "카카오 가입 정보가 없거나 만료되었습니다. 카카오로 다시 시작해주세요.",
    410,
    "KAKAO_SIGNUP_EXPIRED",
  );

/** 가입 전 카카오 프로필을 서명한다. 원문은 이 사람의 브라우저(HttpOnly 쿠키)에만 둔다. */
export function signPendingKakaoProfile(profile: KakaoProfile): string {
  return jwt.sign(
    { type: KAKAO_SIGNUP_TOKEN_TYPE, ...profile },
    process.env.JWT_SECRET as string,
    { expiresIn: KAKAO_SIGNUP_TTL_SECONDS },
  );
}

/** 서명을 확인한 프로필. 만료·위조·다른 용도의 토큰이거나 값 모양이 맞지 않으면 null이다. */
export function verifyPendingKakaoProfile(token: string): KakaoProfile | null {
  let payload: unknown;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET as string);
  } catch {
    return null;
  }
  if (typeof payload !== "object" || payload === null) return null;
  const { type, kakaoId, email, nickname, profileImageUrl } = payload as Record<
    string,
    unknown
  >;
  if (
    type !== KAKAO_SIGNUP_TOKEN_TYPE ||
    typeof kakaoId !== "string" ||
    typeof email !== "string" ||
    typeof nickname !== "string" ||
    (profileImageUrl !== null && typeof profileImageUrl !== "string")
  ) {
    return null;
  }
  return { kakaoId, email, nickname, profileImageUrl };
}

/**
 * 카카오로 처음 들어온 사람은 콜백에서 바로 계정을 만들지 않고, 약관 동의 화면에서 동의를 받은 뒤 만든다.
 * 그 사이 카카오 프로필은 서명한 단기 쿠키에 둔다. 서버에 따로 저장하지 않으므로 동의하지 않고 떠나면
 * 개인정보가 남지 않는다.
 */
export const kakaoSignupService = {
  /** 콜백에서 가입 전 프로필을 쿠키에 둔다. */
  async hold(profile: KakaoProfile): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(KAKAO_SIGNUP_COOKIE, signPendingKakaoProfile(profile), {
      ...AUTH_COOKIE_OPTIONS,
      path: KAKAO_SIGNUP_COOKIE_PATH,
      maxAge: KAKAO_SIGNUP_TTL_SECONDS,
    });
  },

  async read(): Promise<KakaoProfile | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get(KAKAO_SIGNUP_COOKIE)?.value;
    return token ? verifyPendingKakaoProfile(token) : null;
  },

  /**
   * 동의 화면에 보여 줄 값. 이메일 원문은 보내지 않고 안내 메일 항목을 보일지만 알린다.
   * 기다리는 가입이 없으면 null이다. 화면이 뜰 때 부르므로 오류로 두지 않는다(Discord 에러 채널에 쌓인다).
   */
  async pending(): Promise<{
    nickname: string;
    canReceiveEmail: boolean;
  } | null> {
    const profile = await this.read();
    if (!profile) return null;
    return {
      nickname: profile.nickname,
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
    const user = await authService.signUpWithKakao(profile, consent);
    // 경로를 정해 구운 쿠키는 같은 경로로 덮어야 지워진다. 빈 값과 maxAge 0으로 덮는다.
    const cookieStore = await cookies();
    cookieStore.set(KAKAO_SIGNUP_COOKIE, "", {
      ...AUTH_COOKIE_OPTIONS,
      path: KAKAO_SIGNUP_COOKIE_PATH,
      maxAge: 0,
    });
    return user;
  },
};
