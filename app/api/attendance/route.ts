import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";
import { attendanceService } from "@/lib/services/attendance/attendanceService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";

export async function GET() {
  try {
    const userId = await authService.getUserIdFromCookie(await cookies());
    const status = await attendanceService.getStatus(userId);
    return NextResponse.json(status);
  } catch (error) {
    return errorHandler(error);
  }
}

export async function POST() {
  try {
    const userId = await authService.getUserIdFromCookie(await cookies());
    // 날짜는 클라이언트가 보내지 않고 서버의 현재 KST 시각으로 결정한다.
    const status = await attendanceService.checkIn(userId);
    return NextResponse.json(status);
  } catch (error) {
    return errorHandler(error);
  }
}
