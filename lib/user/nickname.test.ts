import { describe, expect, test } from "vitest";
import {
  NICKNAME_LENGTH_MESSAGE,
  isNicknameLengthValid,
  nicknameChangeError,
  numberedNickname,
  socialNicknameCandidate,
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

// 프로필 수정은 바꾸지 않은 닉네임도 보내므로, 소셜 가입은 규칙(2~50자, 탈퇴 표시 이름 금지) 안의 닉네임만 만든다.
describe("socialNicknameCandidate", () => {
  const FALLBACK = "구글_110169484474386276334";

  test("계정 이름의 앞뒤 공백을 지워 쓴다", () => {
    expect(socialNicknameCandidate("  홍길동  ", FALLBACK)).toBe("홍길동");
  });

  test("50자를 넘는 이름은 50자로 자른다", () => {
    expect(socialNicknameCandidate("가".repeat(60), FALLBACK)).toBe(
      "가".repeat(50),
    );
  });

  test.each([
    ["이름 없음", null],
    ["빈 이름", "   "],
    ["1자 이름", "김"],
    ["탈퇴 표시 이름", "탈퇴한 사용자"],
    ["띄어쓰기를 바꾼 탈퇴 표시 이름", "탈퇴한사용자 2"],
  ])("%s → fallback", (_, name) => {
    expect(socialNicknameCandidate(name, FALLBACK)).toBe(FALLBACK);
  });
});

describe("numberedNickname", () => {
  test("뒤에 _번호를 붙인다", () => {
    expect(numberedNickname("홍길동", 1)).toBe("홍길동_1");
    expect(numberedNickname("홍길동", 12)).toBe("홍길동_12");
  });

  test("붙인 뒤에도 50자를 넘지 않게 앞부분을 자른다", () => {
    const result = numberedNickname("가".repeat(50), 3);
    expect(result).toBe(`${"가".repeat(48)}_3`);
    expect(isNicknameLengthValid(result)).toBe(true);
  });
});
