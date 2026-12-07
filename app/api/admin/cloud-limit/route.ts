import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/http/requestBody";
import { checkAdminRole } from "@/lib/server-utils";
import { cloudLimitService } from "@/lib/services/admin/cloudLimitService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 클라우드 모델 하루 생성 한도와 오늘(KST) 사용량
export async function GET() {
  try {
    await checkAdminRole();
    return NextResponse.json(await cloudLimitService.getStatus());
  } catch (error) {
    return errorHandler(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await checkAdminRole();
    const body = await readJsonBody(request);
    return NextResponse.json(
      await cloudLimitService.updateDailyLimit(body?.dailyLimit),
    );
  } catch (error) {
    return errorHandler(error);
  }
}
