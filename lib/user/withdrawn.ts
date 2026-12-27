// 회원 탈퇴(익명화)와 관련된 순수 함수 모음. 서버 전용 모듈을 가져오지 않는다.
import type { Prisma } from "@/lib/generated/prisma";
import {
  WITHDRAWN_DISPLAY_NAME,
  WITHDRAWN_EMAIL_DOMAIN,
} from "@/constants/user.constants";

/** 작성자로 내보낼 사용자 열. deletedAt이 있어야 toPublicAuthor가 탈퇴 여부를 안다. */
export const AUTHOR_SELECT = {
  id: true,
  nickname: true,
  profileImageUrl: true,
  deletedAt: true,
} as const satisfies Prisma.UserSelect;

export interface PublicAuthor {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
}

/**
 * 작성자 정보를 화면에 보낼 모양으로 바꾼다.
 * 탈퇴한 계정의 nickname 칸에는 유니크 제약 때문에 자리 표시 값이 들어 있으므로,
 * 그 값을 내보내지 않고 "탈퇴한 사용자"로 바꾼다.
 */
export function toPublicAuthor(user: {
  id: number;
  nickname: string;
  profileImageUrl: string | null;
  deletedAt: Date | null;
}): PublicAuthor {
  if (user.deletedAt) {
    return {
      id: user.id,
      nickname: WITHDRAWN_DISPLAY_NAME,
      profileImageUrl: null,
    };
  }
  return {
    id: user.id,
    nickname: user.nickname,
    profileImageUrl: user.profileImageUrl,
  };
}

/**
 * "탈퇴한 사용자"로 시작하는 닉네임은 쓰지 못하게 한다.
 * 탈퇴한 계정의 자리 표시 닉네임과 겹치면 탈퇴가 유니크 오류로 실패하고,
 * 살아 있는 사람이 탈퇴한 사람의 댓글인 척할 수도 있다. 띄어쓰기를 바꿔 피하지 못하게 공백을 빼고 본다.
 */
export function isReservedNickname(nickname: string): boolean {
  const compact = (value: string) => value.replace(/\s/g, "");
  return compact(nickname).startsWith(compact(WITHDRAWN_DISPLAY_NAME));
}

/**
 * 탈퇴한 계정의 email·nickname 자리에 넣을 값.
 * 닉네임은 isReservedNickname이 막는 접두사라 살아 있는 계정과 겹치지 않는다.
 * 이메일은 가입 때 형식만 보므로 누구나 같은 주소로 가입해 둘 수 있어서, 무작위 값을 섞어 겹치지 않게 한다.
 */
export function withdrawnPlaceholders(
  userId: number,
  randomToken: string,
): { email: string; nickname: string } {
  return {
    email: `withdrawn-${userId}-${randomToken}@${WITHDRAWN_EMAIL_DOMAIN}`,
    nickname: `${WITHDRAWN_DISPLAY_NAME}#${userId}`,
  };
}

// 좋아요·댓글 알림 문구는 "<닉네임>님이 회원님의 …" 꼴로 만들 때 닉네임을 박아 둔다.
const ACTOR_MESSAGE_MARKER = "님이 회원님의 ";

/**
 * 탈퇴한 사람이 남에게 보낸 알림 문구의 닉네임을 "탈퇴한 사용자"로 바꾼다.
 * 알림 목록이 이름을 굵게 보이려고 같은 자리에서 자르므로(splitActorMessage) "<이름>님이 회원님의 …" 꼴을 그대로 둔다.
 * 닉네임 안에 "님이 "가 들어 있을 수 있어 문구 뒷부분(템플릿)을 기준으로 자른다.
 * 템플릿을 찾지 못하면 닉네임이 남아 있을 수 있으므로 null을 돌려준다(호출부가 그 알림을 지운다).
 */
export function anonymizeActorMessage(message: string | null): string | null {
  if (message === null) return null;
  const index = message.lastIndexOf(ACTOR_MESSAGE_MARKER);
  if (index < 0) return null;
  return `${WITHDRAWN_DISPLAY_NAME}${message.slice(index)}`;
}

/**
 * 알림 문구를 이름과 나머지로 나눈다. 목록에서 이름만 굵게 보일 때 쓴다.
 * 첫 "님"에서 자르면 "회원님"이나 닉네임 속 "님"까지 잘리므로 위와 같은 자리에서 자른다.
 * 템플릿을 찾지 못하면 이름 없이 문구를 그대로 돌려준다.
 */
export function splitActorMessage(message: string): {
  name: string | null;
  rest: string;
} {
  const index = message.lastIndexOf(ACTOR_MESSAGE_MARKER);
  if (index < 0) return { name: null, rest: message };
  return { name: message.slice(0, index), rest: message.slice(index) };
}
