import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { toPublicAuthor } from "@/lib/user/withdrawn";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const param = await params;
    const userId = parseInt(param.id, 10);
    if (isNaN(userId)) {
      return NextResponse.json(
        { error: "유효하지 않은 사용자 ID입니다." },
        { status: 400 },
      );
    }

    const user = await authService.getUserInfoById(userId);

    // 민감한 정보 제거 (크레딧은 본인만 볼 수 있도록). 탈퇴한 계정은 "탈퇴한 사용자"로 보낸다.
    return NextResponse.json(toPublicAuthor(user));
  } catch (error) {
    return errorHandler(error);
  }
}
