import { NextRequest, NextResponse } from "next/server";
import { googleAuthService } from "@/lib/services/auth/googleAuthService";

export const runtime = "nodejs";

// 로그인 버튼이 이 주소로 이동한다. state 쿠키를 굽고 Google 동의 화면으로 보낸다.
export async function GET(req: NextRequest) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
  return NextResponse.redirect(
    new URL(await googleAuthService.startLogin(), baseUrl),
  );
}
