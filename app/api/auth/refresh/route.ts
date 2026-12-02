import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { cookies } from "next/headers";
import { REFRESH_TOKEN_COOKIE } from "@/constants/auth.constants";

export async function POST(_req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const refreshToken = cookieStore.get(REFRESH_TOKEN_COOKIE)?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { message: "리프레시 토큰이 없습니다." },
        { status: 400 },
      );
    }

    // 새 액세스 토큰은 HTTP-only 쿠키로만 내보낸다. 본문에 넣으면 스크립트가 읽을 수 있게 된다.
    await authService.refreshAccessToken(refreshToken);

    return NextResponse.json(
      { message: "액세스 토큰이 갱신되었습니다." },
      { status: 200 },
    );
  } catch (error) {
    console.error("토큰 갱신 에러:", error);
    return errorHandler(error);
  }
}
