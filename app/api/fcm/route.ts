import { readJsonBody } from "@/lib/http/requestBody";
import { errorHandler } from "@/lib/errors/errorHandler";
import { fcmService } from "@/lib/services/notification/fcmService";
import { authService } from "@/lib/services/auth/authService";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);
    const body = await readJsonBody(request);

    // 저장이 끝나야 성공으로 응답한다. 기다리지 않으면 실패해도 성공으로 보이고 오류는 처리되지 않은 거부로 남는다.
    await fcmService.updateFCMToken(userId, body?.token);

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorHandler(error);
  }
}
