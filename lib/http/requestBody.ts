import { REQUEST_BODY_ERROR_CODES } from "@/constants/http.constants";
import { ApiError } from "@/lib/errors/AppError";

// request.json()과 같은 타입. 라우트가 바로 구조 분해해 쓰던 방식을 그대로 둔다.
type JsonBody = Awaited<ReturnType<Request["json"]>>;

/**
 * 클라이언트가 본문을 보내다 연결을 끊었으면(모바일 네트워크 끊김 등) 400 ApiError를 던진다.
 *
 * 이때 본문 스트림은 node:http가 던진 Error("aborted")(code ECONNRESET)로 실패하고, 그대로 두면 500이 되어
 * Sentry·Discord로 간다. Next 16 라우트에서 확인해 보니 응답이 닫힌 것을 보고 request.signal이 먼저 끊겨 있었다.
 * 오류 코드와 signal이 둘 다 맞을 때만 끊긴 것으로 본다. 끊긴 순간에 겹친 서버 코드 잘못을 400으로 감추지 않는다.
 * 받을 클라이언트가 없으므로 응답 내용은 중요하지 않다. 원래 오류는 담지 않는다.
 */
function throwIfClientDisconnected(request: Request, error: unknown) {
  if (
    request.signal.aborted &&
    error instanceof Error &&
    (error as NodeJS.ErrnoException).code === "ECONNRESET"
  ) {
    throw new ApiError(
      "본문을 받는 중 연결이 끊겼습니다.",
      400,
      REQUEST_BODY_ERROR_CODES.REQUEST_ABORTED,
    );
  }
}

/**
 * 요청 본문을 JSON으로 읽는다. JSON이 아니면 400 ApiError를 던진다.
 *
 * request.json()을 그대로 쓰면 깨진 본문이 SyntaxError → 500이 되어 Sentry·Discord로 간다.
 * 그 오류 메시지는 본문 앞부분을 담으므로(`Unexpected token 'p', "password=h"...`) 비밀번호 일부가 새고,
 * 누구나 깨진 본문을 보내 알림을 쏟아내고 Sentry 한도를 쓸 수 있다. 사용자 쪽 문제라 400으로 돌려준다.
 */
export async function readJsonBody(request: Request): Promise<JsonBody> {
  try {
    return await request.json();
  } catch (error) {
    throwIfClientDisconnected(request, error);
    if (error instanceof SyntaxError) {
      throw new ApiError(
        "요청 형식이 올바르지 않습니다.",
        400,
        REQUEST_BODY_ERROR_CODES.INVALID_JSON,
      );
    }
    throw error;
  }
}

// request.formData()가 사용자 본문 때문에 실패할 때의 TypeError 메시지(undici 7.30(Node 24)·8.14에서 같다).
// 본문을 두 번 읽은 서버 코드 잘못("Body is unusable: ...")도 같은 TypeError라 종류만으로는 가를 수 없다.
// 메시지를 정해 두고 그 밖의 것은 그대로 던져, 모르는 오류를 400으로 감추지 않는다.
const FORM_DATA_CLIENT_ERRORS = [
  // multipart 파싱 실패. 파서가 직접 던지는 실패는 모두 이 문구이고 자세한 이유는 cause에 담긴다.
  "Failed to parse body as FormData.",
  // Content-Type이 multipart/form-data나 application/x-www-form-urlencoded가 아님
  'Content-Type was not one of "multipart/form-data" or "application/x-www-form-urlencoded".',
];

/**
 * 요청 본문을 FormData로 읽는다. 사용자가 보낸 본문이 폼이 아니면 400 ApiError를 던진다.
 *
 * request.formData()를 그대로 쓰면 깨진 multipart나 잘못된 Content-Type이 TypeError → 500이 되어
 * Sentry·Discord로 간다. 사용자 쪽 문제라 400으로 돌려준다. 원래 오류는 담지 않는다.
 */
export async function readFormDataBody(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch (error) {
    throwIfClientDisconnected(request, error);
    if (
      (error instanceof TypeError &&
        FORM_DATA_CLIENT_ERRORS.includes(error.message)) ||
      // 파일 이름(filename*=utf-8''...)의 퍼센트 인코딩이 깨지면 파서의 decodeURIComponent가 URIError를 던진다.
      // formData()에서 URIError가 나는 곳은 이 사용자 헤더를 푸는 곳뿐이다.
      error instanceof URIError
    ) {
      throw new ApiError(
        "요청 형식이 올바르지 않습니다.",
        400,
        REQUEST_BODY_ERROR_CODES.INVALID_FORM_DATA,
      );
    }
    throw error;
  }
}
