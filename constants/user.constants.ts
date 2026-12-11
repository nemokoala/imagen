// 탈퇴한 계정을 화면에 보일 때 쓰는 이름. 탈퇴한 사람이 남긴 이미지·댓글·알림의 작성자로 보인다.
export const WITHDRAWN_DISPLAY_NAME = "탈퇴한 사용자";

// 탈퇴할 때 email·nickname 자리에 넣는 값. 두 컬럼 모두 NOT NULL UNIQUE라 비울 수 없다.
// .invalid는 실제로 쓰일 수 없는 최상위 도메인(RFC 2606)이라 진짜 주소와 겹치지 않는다.
export const WITHDRAWN_EMAIL_DOMAIN = "withdrawn.invalid";

// 닉네임 길이(자). 가입 폼(schemas/auth.ts)과 서버(가입·프로필 수정)가 함께 쓴다. 문자 종류는 제한하지 않는다.
// zod의 min·max와 같은 기준(String.length)으로 센다.
export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 50;
