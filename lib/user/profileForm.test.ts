import { describe, expect, test } from "vitest";
import { ApiError } from "@/lib/errors/AppError";
import { readProfileForm } from "./profileForm";

const form = (entries: [string, string | File][]) => {
  const formData = new FormData();
  for (const [name, value] of entries) formData.append(name, value);
  return formData;
};

const image = () => new File(["png"], "me.png", { type: "image/png" });

describe("readProfileForm", () => {
  test("닉네임 글자와 이미지 파일을 꺼낸다", () => {
    const file = image();

    expect(
      readProfileForm(
        form([
          ["nickname", "코알라"],
          ["image", file],
        ]),
      ),
    ).toEqual({ nickname: "코알라", image: file });
  });

  // 프로필 수정 화면은 사진을 고르지 않으면 image를 보내지 않는다.
  test("보내지 않은 값은 null로 돌려준다", () => {
    expect(readProfileForm(form([]))).toEqual({ nickname: null, image: null });
  });

  // formData.get()은 글자와 파일을 가리지 않는다. 그대로 쓰면 닉네임 파일은 닉네임 검사에서,
  // 이미지 글자는 파일 저장에서 TypeError가 나 500이 된다. 사용자가 보낸 값이 잘못된 것이므로 400이다.
  test.each<[string, [string, string | File][]]>([
    ["닉네임을 파일로 보낸 폼", [["nickname", image()]]],
    ["이미지를 글자로 보낸 폼", [["image", "hunter2"]]],
    ["이미지를 빈 글자로 보낸 폼", [["image", ""]]],
    [
      "닉네임은 맞고 이미지만 글자인 폼",
      [
        ["nickname", "코알라"],
        ["image", "hunter2"],
      ],
    ],
  ])("%s은 400 ApiError로 막는다", (_, entries) => {
    const error = (() => {
      try {
        readProfileForm(form(entries));
      } catch (e) {
        return e;
      }
    })();

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ statusCode: 400 });
  });
});
