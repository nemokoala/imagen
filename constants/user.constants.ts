// 탈퇴한 계정을 화면에 보일 때 쓰는 이름. 탈퇴한 사람이 남긴 이미지·댓글·알림의 작성자로 보인다.
export const WITHDRAWN_DISPLAY_NAME = "탈퇴한 사용자";

// 탈퇴할 때 email·nickname 자리에 넣는 값. 두 컬럼 모두 NOT NULL UNIQUE라 비울 수 없다.
// .invalid는 실제로 쓰일 수 없는 최상위 도메인(RFC 2606)이라 진짜 주소와 겹치지 않는다.
export const WITHDRAWN_EMAIL_DOMAIN = "withdrawn.invalid";
