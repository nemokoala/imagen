import { NextResponse } from "next/server";
import { checkAdminRole } from "@/lib/server-utils";
import { errorHandler } from "@/lib/errors/errorHandler";
import { creditService } from "@/lib/services/credit/creditService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 원장 대사: 원장 합계·마지막 행 잔액·행 사이 연결이 현재 잔액과 맞지 않는 계정 목록
export async function GET() {
  try {
    await checkAdminRole();
    const result = await creditService.reconcile();
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return errorHandler(error);
  }
}
