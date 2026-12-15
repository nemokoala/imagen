import jwt from "jsonwebtoken";
import { describe, expect, test } from "vitest";
import { SOCIAL_SIGNUP_TOKEN_TYPE } from "@/constants/auth.constants";
import type { SocialProfile } from "./authService";
import {
  signPendingSocialProfile,
  verifyPendingSocialProfile,
} from "./socialSignupService";

const KAKAO: SocialProfile = {
  provider: "kakao",
  providerId: "4012345678",
  email: "someone@example.test",
  name: "카카오친구",
  profileImageUrl: "https://k.kakaocdn.net/profile.jpg",
};

const GOOGLE: SocialProfile = {
  provider: "google",
  providerId: "110169484474386276334",
  email: "someone@gmail.test",
  name: null,
  profileImageUrl: null,
};

const secret = () => process.env.JWT_SECRET as string;
const signRaw = (payload: Record<string, unknown>) =>
  jwt.sign({ type: SOCIAL_SIGNUP_TOKEN_TYPE, ...payload }, secret());

describe("가입 전 소셜 프로필 토큰", () => {
  test("카카오·Google 프로필을 그대로 되읽는다(이름·사진이 없어도)", () => {
    expect(verifyPendingSocialProfile(signPendingSocialProfile(KAKAO))).toEqual(
      KAKAO,
    );
    expect(
      verifyPendingSocialProfile(signPendingSocialProfile(GOOGLE)),
    ).toEqual(GOOGLE);
  });

  test("액세스 토큰처럼 다른 용도로 서명한 토큰은 받지 않는다", () => {
    const accessToken = jwt.sign({ userId: 1, type: "access" }, secret());
    expect(verifyPendingSocialProfile(accessToken)).toBeNull();
    const untyped = jwt.sign({ ...KAKAO }, secret());
    expect(verifyPendingSocialProfile(untyped)).toBeNull();
  });

  test("다른 키로 서명했거나 내용을 바꾼 토큰은 받지 않는다", () => {
    const forged = jwt.sign(
      { type: SOCIAL_SIGNUP_TOKEN_TYPE, ...KAKAO },
      "other-key",
    );
    expect(verifyPendingSocialProfile(forged)).toBeNull();

    const [header, , signature] = signPendingSocialProfile(KAKAO).split(".");
    const payload = Buffer.from(
      JSON.stringify({
        type: SOCIAL_SIGNUP_TOKEN_TYPE,
        ...KAKAO,
        providerId: "1",
      }),
    ).toString("base64url");
    expect(
      verifyPendingSocialProfile(`${header}.${payload}.${signature}`),
    ).toBeNull();
  });

  test("만료된 토큰은 받지 않는다", () => {
    const expired = jwt.sign(
      { type: SOCIAL_SIGNUP_TOKEN_TYPE, ...KAKAO },
      secret(),
      { expiresIn: -1 },
    );
    expect(verifyPendingSocialProfile(expired)).toBeNull();
  });

  test("값 모양이 맞지 않으면 받지 않는다", () => {
    // 모르는 공급자면 어느 ID 칸에 넣을지 알 수 없다.
    expect(
      verifyPendingSocialProfile(signRaw({ ...KAKAO, provider: "naver" })),
    ).toBeNull();
    expect(
      verifyPendingSocialProfile(signRaw({ ...KAKAO, providerId: 4012345678 })),
    ).toBeNull();
    expect(
      verifyPendingSocialProfile(signRaw({ ...KAKAO, providerId: "" })),
    ).toBeNull();
    expect(
      verifyPendingSocialProfile(signRaw({ ...KAKAO, email: undefined })),
    ).toBeNull();
    expect(
      verifyPendingSocialProfile(signRaw({ ...KAKAO, name: 7 })),
    ).toBeNull();
  });
});
