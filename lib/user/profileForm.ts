import { ApiError } from "@/lib/errors/AppError";

/**
 * 프로필 수정(PATCH /api/users/me) 폼에서 닉네임과 새 프로필 사진을 꺼낸다. 보내지 않은 값은 null이다.
 *
 * formData.get()은 글자와 파일을 가리지 않고 돌려준다. 확인 없이 쓰면 닉네임에 파일을 보낸 요청은
 * 닉네임 검사(isReservedNickname)에서, 이미지에 글자를 보낸 요청은 파일 저장(file.arrayBuffer)에서
 * TypeError가 나 500이 된다. 사용자가 보낸 값이 잘못된 것이므로 400으로 막는다.
 */
export function readProfileForm(formData: FormData): {
  nickname: string | null;
  image: File | null;
} {
  const nickname = formData.get("nickname");
  const image = formData.get("image");

  if (nickname !== null && typeof nickname !== "string") {
    throw new ApiError(
      "닉네임은 글자로 보내야 합니다.",
      400,
      "INVALID_PROFILE_FORM",
    );
  }
  if (typeof image === "string") {
    throw new ApiError(
      "프로필 이미지는 파일로 보내야 합니다.",
      400,
      "INVALID_PROFILE_FORM",
    );
  }

  return { nickname, image };
}
