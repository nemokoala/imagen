import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/http/requestBody";
import { checkAdminRole } from "@/lib/server-utils";
import { errorHandler } from "@/lib/errors/errorHandler";
import { ApiError } from "@/lib/errors/AppError";
import { parseIdParam } from "@/lib/http/idParam";
import { parseAdminCreditAdjustment } from "@/lib/credit/adminAdjustment";
import { creditService } from "@/lib/services/credit/creditService";

export const runtime = "nodejs";

// 관리자 크레딧 조정. 화면은 목표 잔액과 메모를 보내고, 서버가 잠근 현재 잔액과의 차액을 원장에 남긴다.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const admin = await checkAdminRole();

    const userId = parseIdParam((await params).id);
    if (userId === null) {
      throw new ApiError(
        "유효하지 않은 사용자 ID입니다.",
        400,
        "INVALID_USER_ID",
      );
    }

    const adjustment = parseAdminCreditAdjustment(await readJsonBody(request));
    const { user, transaction } = await creditService.adjustByAdmin({
      userId,
      adminId: admin.id,
      ...adjustment,
    });

    // 예전처럼 사용자 칸을 그대로 돌려주고, 남긴 원장 행(바꾸지 않았으면 null)을 붙인다.
    return NextResponse.json({ ...user, transaction });
  } catch (error) {
    return errorHandler(error);
  }
}
