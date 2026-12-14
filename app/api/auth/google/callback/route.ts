import { NextRequest, NextResponse } from "next/server";
import { googleAuthService } from "@/lib/services/auth/googleAuthService";

export const runtime = "nodejs";

// Google Console에 등록한 리디렉션 URI다. 성공하면 콜백 페이지로, 실패하면 로그인 화면으로 보낸다.
export async function GET(req: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
  const { searchParams } = req.nextUrl;
  const path = await googleAuthService.finishLogin({
    code: searchParams.get("code"),
    error: searchParams.get("error"),
    state: searchParams.get("state"),
  });
  return NextResponse.redirect(new URL(path, baseUrl));
}
