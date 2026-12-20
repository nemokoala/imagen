import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";
import { creditService } from "@/lib/services/credit/creditService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readPagination } from "@/lib/http/pagination";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 프로필 크레딧 내역 탭: 내 크레딧 변동(최신순)
export async function GET(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    const pagination = readPagination(req.nextUrl.searchParams, {
      defaultLimit: 20,
    });
    const history = await creditService.listForUser(userId, pagination);
    return NextResponse.json({ success: true, ...history });
  } catch (error) {
    return errorHandler(error);
  }
}
