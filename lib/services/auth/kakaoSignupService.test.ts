import jwt from "jsonwebtoken";
import { describe, expect, test } from "vitest";
import {
  signPendingKakaoProfile,
  verifyPendingKakaoProfile,
} from "./kakaoSignupService";

const PROFILE = {
  kakaoId: "4012345678",
  email: "someone@example.test",
  nickname: "카카오친구",
  profileImageUrl: "https://k.kakaocdn.net/profile.jpg",
};

const secret = () => process.env.JWT_SECRET as string;

describe("가입 전 카카오 프로필 토큰", () => {
  test("서명한 프로필을 그대로 되읽는다", () => {
    expect(verifyPendingKakaoProfile(signPendingKakaoProfile(PROFILE))).toEqual(
      PROFILE,
    );
    const noPhoto = { ...PROFILE, profileImageUrl: null };
    expect(verifyPendingKakaoProfile(signPendingKakaoProfile(noPhoto))).toEqual(
      noPhoto,
    );
  });

  test("액세스 토큰처럼 다른 용도로 서명한 토큰은 받지 않는다", () => {
    const accessToken = jwt.sign({ userId: 1, type: "access" }, secret());
    expect(verifyPendingKakaoProfile(accessToken)).toBeNull();
    const untyped = jwt.sign({ ...PROFILE }, secret());
    expect(verifyPendingKakaoProfile(untyped)).toBeNull();
  });

  test("다른 키로 서명했거나 내용을 바꾼 토큰은 받지 않는다", () => {
    const forged = jwt.sign({ type: "kakao-signup", ...PROFILE }, "other-key");
    expect(verifyPendingKakaoProfile(forged)).toBeNull();

    const [header, , signature] = signPendingKakaoProfile(PROFILE).split(".");
    const payload = Buffer.from(
      JSON.stringify({ type: "kakao-signup", ...PROFILE, kakaoId: "1" }),
    ).toString("base64url");
    expect(
      verifyPendingKakaoProfile(`${header}.${payload}.${signature}`),
    ).toBeNull();
  });

  test("만료된 토큰은 받지 않는다", () => {
    const expired = jwt.sign({ type: "kakao-signup", ...PROFILE }, secret(), {
      expiresIn: -1,
    });
    expect(verifyPendingKakaoProfile(expired)).toBeNull();
  });

  test("값 모양이 맞지 않으면 받지 않는다", () => {
    const numericId = jwt.sign(
      { type: "kakao-signup", ...PROFILE, kakaoId: 4012345678 },
      secret(),
    );
    expect(verifyPendingKakaoProfile(numericId)).toBeNull();
    const noEmail = jwt.sign(
      { type: "kakao-signup", ...PROFILE, email: undefined },
      secret(),
    );
    expect(verifyPendingKakaoProfile(noEmail)).toBeNull();
  });
});
