// 사용자 이메일 칸에 대한 순수 함수. 화면(프로필 수정)과 서버가 함께 쓰므로 서버 전용 모듈을 가져오지 않는다.
import { WITHDRAWN_EMAIL_DOMAIN } from "@/constants/user.constants";

/**
 * 카카오가 이메일을 주지 않은 계정의 email 칸에 넣는 값. email이 NOT NULL UNIQUE라 비울 수 없다.
 * 가입한 사람의 주소가 아니고 kakao.com의 다른 사람 주소일 수도 있으므로 메일을 보내지 않는다.
 */
export function kakaoPlaceholderEmail(kakaoId: string): string {
  return `kakao_${kakaoId}@kakao.com`;
}

const KAKAO_PLACEHOLDER_EMAIL = /^kakao_\d+@kakao\.com$/;

/**
 * 서비스 안내 메일을 보낼 수 있는 주소인지. 카카오 자리 표시 주소와 탈퇴 자리 표시 주소는 가입한 사람의
 * 주소가 아니므로 수신 동의도 받지 않는다.
 */
export function canReceiveNoticeEmail(email: string): boolean {
  return (
    !KAKAO_PLACEHOLDER_EMAIL.test(email) &&
    !email.endsWith(`@${WITHDRAWN_EMAIL_DOMAIN}`)
  );
}
