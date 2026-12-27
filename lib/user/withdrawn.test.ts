import { describe, expect, test } from "vitest";
import {
  anonymizeActorMessage,
  splitActorMessage,
  isReservedNickname,
  toPublicAuthor,
  withdrawnPlaceholders,
} from "./withdrawn";

describe("toPublicAuthor", () => {
  const author = {
    id: 7,
    nickname: "등대지기",
    profileImageUrl: "/api/uploads/profiles/7/a.png",
  };

  test("살아 있는 계정은 닉네임과 프로필 사진을 그대로 보낸다", () => {
    expect(toPublicAuthor({ ...author, deletedAt: null })).toEqual(author);
  });

  test("탈퇴한 계정은 '탈퇴한 사용자'로 보내고 사진을 비운다", () => {
    expect(
      toPublicAuthor({
        ...author,
        nickname: "탈퇴한 사용자#7",
        deletedAt: new Date(),
      }),
    ).toEqual({ id: 7, nickname: "탈퇴한 사용자", profileImageUrl: null });
  });

  test("deletedAt 같은 내부 열은 내보내지 않는다", () => {
    expect(toPublicAuthor({ ...author, deletedAt: null })).not.toHaveProperty(
      "deletedAt",
    );
  });
});

describe("isReservedNickname", () => {
  test.each([
    "탈퇴한 사용자",
    "탈퇴한 사용자#3",
    "탈퇴한사용자",
    " 탈퇴한  사용자",
  ])("%s는 쓸 수 없다", (nickname) => {
    expect(isReservedNickname(nickname)).toBe(true);
  });

  test.each(["사용자", "탈퇴", "나는 탈퇴한 사용자", "등대지기"])(
    "%s는 쓸 수 있다",
    (nickname) => {
      expect(isReservedNickname(nickname)).toBe(false);
    },
  );
});

describe("withdrawnPlaceholders", () => {
  test("닉네임은 쓸 수 없는 접두사로, 이메일은 .invalid 도메인으로 만든다", () => {
    const { email, nickname } = withdrawnPlaceholders(12, "abc");

    expect(isReservedNickname(nickname)).toBe(true);
    expect(email).toBe("withdrawn-12-abc@withdrawn.invalid");
  });

  test("사용자마다 닉네임이 다르다(유니크 제약)", () => {
    expect(withdrawnPlaceholders(1, "x").nickname).not.toBe(
      withdrawnPlaceholders(2, "x").nickname,
    );
  });
});

describe("anonymizeActorMessage", () => {
  test.each([
    [
      "등대지기님이 회원님의 이미지를 좋아합니다.",
      "탈퇴한 사용자님이 회원님의 이미지를 좋아합니다.",
    ],
    [
      "등대지기님이 회원님의 이미지에 댓글을 남겼습니다.",
      "탈퇴한 사용자님이 회원님의 이미지에 댓글을 남겼습니다.",
    ],
    [
      "등대지기님이 회원님의 댓글에 답글을 남겼습니다.",
      "탈퇴한 사용자님이 회원님의 댓글에 답글을 남겼습니다.",
    ],
  ])("%s → %s", (message, expected) => {
    expect(anonymizeActorMessage(message)).toBe(expected);
  });

  test("닉네임에 '님이 '가 들어 있어도 닉네임을 남기지 않는다", () => {
    expect(
      anonymizeActorMessage("김님이 짱님이 회원님의 이미지를 좋아합니다."),
    ).toBe("탈퇴한 사용자님이 회원님의 이미지를 좋아합니다.");
  });

  test("형식을 알 수 없으면 null을 돌려준다", () => {
    expect(anonymizeActorMessage("등대지기가 다녀갔습니다.")).toBeNull();
    expect(anonymizeActorMessage(null)).toBeNull();
  });
});

describe("splitActorMessage", () => {
  test("이름과 나머지를 이으면 원래 문구 그대로다", () => {
    expect(
      splitActorMessage("등대지기님이 회원님의 이미지를 좋아합니다."),
    ).toEqual({
      name: "등대지기",
      rest: "님이 회원님의 이미지를 좋아합니다.",
    });
  });

  test("닉네임에 '님'이 들어 있어도 닉네임 전체를 이름으로 본다", () => {
    expect(
      splitActorMessage("별님님이 회원님의 댓글에 답글을 남겼습니다."),
    ).toEqual({
      name: "별님",
      rest: "님이 회원님의 댓글에 답글을 남겼습니다.",
    });
  });

  test("형식을 알 수 없으면 이름 없이 문구를 그대로 둔다", () => {
    expect(splitActorMessage("알 수 없는 문구")).toEqual({
      name: null,
      rest: "알 수 없는 문구",
    });
  });
});
