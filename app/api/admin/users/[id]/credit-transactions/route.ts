import { NextRequest, NextResponse } from "next/server";
import { checkAdminRole } from "@/lib/server-utils";
import { errorHandler } from "@/lib/errors/errorHandler";
import { ApiError } from "@/lib/errors/AppError";
import { parseIdParam } from "@/lib/http/idParam";
import { readPagination } from "@/lib/http/pagination";
import { creditService } from "@/lib/services/credit/creditService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 관리자 화면: 한 사용자의 크레딧 내역(최신순, 메모 포함)과 대사 결과
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await checkAdminRole();

    const userId = parseIdParam((await params).id);
    if (userId === null) {
      throw new ApiError(
        "유효하지 않은 사용자 ID입니다.",
        400,
        "INVALID_USER_ID",
      );
    }

    const pagination = readPagination(req.nextUrl.searchParams, {
      defaultLimit: 20,
    });
    const history = await creditService.listForAdmin(userId, pagination);
    return NextResponse.json({ success: true, ...history });
  } catch (error) {
    return errorHandler(error);
  }
}
