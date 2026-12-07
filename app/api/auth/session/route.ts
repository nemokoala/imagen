import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sessionService } from "@/lib/services/auth/sessionService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * 브라우저가 로그인 토큰 쿠키를 가졌는지 알려 준다. 쿠키는 HttpOnly라 브라우저 코드가 직접 읽지 못한다.
 * AuthProvider가 페이지를 열 때 부른다. 서버 액션으로 부르면 Next 라우터 상태가 응답을 기다리는 동안
 * 오류 경계를 그리는 렌더와 겹쳐 화면이 React #310으로 깨지므로 API로 둔다.
 */
export async function GET() {
  try {
    const hasSession = sessionService.hasSessionCookie(await cookies());
    return NextResponse.json({ hasSession });
  } catch (error) {
    return errorHandler(error);
  }
}
