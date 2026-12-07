import { ApiError } from "@/lib/errors/AppError";

// request.json()과 같은 타입. 라우트가 바로 구조 분해해 쓰던 방식을 그대로 둔다.
type JsonBody = Awaited<ReturnType<Request["json"]>>;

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
    if (error instanceof SyntaxError) {
      throw new ApiError("요청 형식이 올바르지 않습니다.", 400, "INVALID_JSON");
    }
    throw error;
  }
}
