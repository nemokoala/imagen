// 요청 본문을 읽지 못했을 때 readJsonBody·readFormDataBody(lib/http/requestBody.ts)가 던지는 ApiError 코드.
// 사용자가 보낸 본문이나 끊긴 연결 때문에 나는 400이라, errorHandler가 Discord 에러 채널로 알리지 않는다.
// 깨진 본문은 로그인 같은 익명 라우트에도 누구나 반복해 보낼 수 있어서, 알리면 채널이 넘치고
// 웹훅 속도 제한에 걸려 진짜 500 알림이 빠질 수 있다.
export const REQUEST_BODY_ERROR_CODES = {
  INVALID_JSON: "INVALID_JSON",
  INVALID_FORM_DATA: "INVALID_FORM_DATA",
  // 클라이언트가 본문을 다 보내기 전에 연결을 끊음
  REQUEST_ABORTED: "REQUEST_ABORTED",
} as const;
