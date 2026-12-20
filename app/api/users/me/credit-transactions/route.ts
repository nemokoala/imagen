import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";
import { creditService } from "@/lib/services/credit/creditService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readPagination } from "@/lib/http/pagination";
import { parseIdParam } from "@/lib/http/idParam";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 프로필 크레딧 내역 탭: 내 크레딧 변동(최신순)
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    const params = req.nextUrl.searchParams;
    const { limit } = readPagination(params, { defaultLimit: 20 });
    // 커서가 없거나 양의 정수가 아니면 처음(가장 최근)부터 읽는다.
    const cursor = parseIdParam(params.get("cursor"));
    const history = await creditService.listForUser(userId, { cursor, limit });
    return NextResponse.json({ success: true, ...history });
  } catch (error) {
    return errorHandler(error);
  }
}
