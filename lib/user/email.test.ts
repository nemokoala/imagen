import { describe, expect, test } from "vitest";
import { canReceiveNoticeEmail, kakaoPlaceholderEmail } from "./email";

describe("canReceiveNoticeEmail", () => {
  test("가입한 사람의 이메일은 받을 수 있다", () => {
    expect(canReceiveNoticeEmail("someone@example.com")).toBe(true);
    // 카카오가 준 실제 kakao.com 주소는 자리 표시 값과 모양이 달라 받을 수 있다.
    expect(canReceiveNoticeEmail("kakao_fan@kakao.com")).toBe(true);
  });

  test("카카오가 이메일을 주지 않아 넣은 자리 표시 주소는 받을 수 없다", () => {
    expect(canReceiveNoticeEmail(kakaoPlaceholderEmail("4012345678"))).toBe(
      false,
    );
  });

  test("탈퇴 자리 표시 주소는 받을 수 없다", () => {
    expect(canReceiveNoticeEmail("withdrawn-7-abc@withdrawn.invalid")).toBe(
      false,
    );
  });
});
