import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { notificationService } from "@/lib/services/notification/notificationService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { cookies } from "next/headers";
import { readPagination } from "@/lib/http/pagination";
import { parseIdParam } from "@/lib/http/idParam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 내 알림(최신순). 헤더 팝업은 첫 페이지만, 프로필 알림 탭은 커서로 이어 받는다.
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    const params = req.nextUrl.searchParams;
    const { limit } = readPagination(params, { defaultLimit: 20 });
    const [page, unreadCount] = await Promise.all([
      notificationService.getNotifications(userId, {
        // 커서가 없거나 양의 정수가 아니면 처음(가장 최근)부터 읽는다.
        cursor: parseIdParam(params.get("cursor")),
        limit,
        unreadOnly: params.get("filter") === "unread",
      }),
      notificationService.getUnreadCount(userId),
    ]);

    return NextResponse.json({
      success: true,
      ...page,
      unreadCount,
    });
  } catch (error: unknown) {
    return errorHandler(error);
  }
}

// 모든 알림 읽음 처리
export async function PATCH() {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    await notificationService.markAllAsRead(userId);

    return NextResponse.json({
      success: true,
      message: "모든 알림을 읽음 처리했습니다.",
    });
  } catch (error: unknown) {
    return errorHandler(error);
  }
}

// 모든 알림 삭제
export async function DELETE() {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    await notificationService.deleteAllNotifications(userId);

    return NextResponse.json({
      success: true,
      message: "모든 알림을 삭제했습니다.",
    });
  } catch (error: unknown) {
    return errorHandler(error);
  }
}
