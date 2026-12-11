// 닉네임 길이 규칙. 프로필 수정 화면과 서버가 함께 쓰므로 서버 전용 모듈을 가져오지 않는다.
// 가입 화면은 같은 상수로 zod 스키마(schemas/auth.ts)를 만든다.
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
} from "@/constants/user.constants";

export const NICKNAME_LENGTH_MESSAGE = `닉네임은 ${NICKNAME_MIN_LENGTH}자 이상 ${NICKNAME_MAX_LENGTH}자 이하여야 합니다.`;

/** zod의 min·max와 같은 기준(String.length)으로 센다. 문자 종류는 보지 않는다. */
export function isNicknameLengthValid(nickname: string): boolean {
  return (
    nickname.length >= NICKNAME_MIN_LENGTH &&
    nickname.length <= NICKNAME_MAX_LENGTH
  );
}

/**
 * 프로필 수정에서 닉네임 길이 오류 문구. 문제가 없으면 null이다.
 * 카카오 가입은 길이 검사 없이 닉네임을 저장해 규칙 밖의 기존 계정이 있고, 프로필 수정 화면은
 * 바꾸지 않은 닉네임도 늘 보낸다. 그래서 닉네임을 바꿀 때만 길이를 본다.
 */
export function nicknameChangeError(
  nickname: string,
  currentNickname: string | null | undefined,
): string | null {
  if (nickname === currentNickname) return null;
  return isNicknameLengthValid(nickname) ? null : NICKNAME_LENGTH_MESSAGE;
}
