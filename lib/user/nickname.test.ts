import { describe, expect, test } from "vitest";
import {
  NICKNAME_LENGTH_MESSAGE,
  isNicknameLengthValid,
  nicknameChangeError,
} from "./nickname";

describe("isNicknameLengthValid", () => {
  test.each([
    ["1자", "가", false],
    ["2자", "가나", true],
    ["50자", "x".repeat(50), true],
    ["51자", "x".repeat(51), false],
  ])("%s → %s", (_, nickname, valid) => {
    expect(isNicknameLengthValid(nickname)).toBe(valid);
  });
});

// 프로필 수정 화면은 바꾸지 않은 닉네임도 늘 보낸다. 카카오 가입으로 규칙 밖 닉네임을 가진 계정이
// 사진만 바꿀 때 막히지 않게, 서버와 같이 닉네임을 바꿀 때만 길이를 본다.
describe("nicknameChangeError", () => {
  const LONG = "k".repeat(60);

  test("바꾸지 않은 닉네임은 규칙 밖이어도 통과한다", () => {
    expect(nicknameChangeError(LONG, LONG)).toBeNull();
    expect(nicknameChangeError("가", "가")).toBeNull();
  });

  test("규칙 밖 닉네임으로 바꾸면 길이 안내 문구를 돌려준다", () => {
    expect(nicknameChangeError("가", LONG)).toBe(NICKNAME_LENGTH_MESSAGE);
    expect(nicknameChangeError("x".repeat(51), "기존닉네임")).toBe(
      NICKNAME_LENGTH_MESSAGE,
    );
  });

  test("규칙 안 닉네임으로 바꾸면 통과한다", () => {
    expect(nicknameChangeError("새닉네임", LONG)).toBeNull();
  });
});
