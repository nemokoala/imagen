import { NextRequest, NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { readJsonBody } from "@/lib/http/requestBody";
import { clientIpFrom } from "@/lib/http/clientIp";
import { errorHandler } from "@/lib/errors/errorHandler";
import { discordService } from "@/lib/services/logs/logService";

interface CreateUserData {
  email: string;
  password: string;
  nickname: string;
  consent?: unknown;
}

export async function POST(req: NextRequest) {
  try {
    const data: CreateUserData = await readJsonBody(req);
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || req.nextUrl.origin;
    const result = await authService.register(
      data,
      baseUrl,
      clientIpFrom(req.headers),
    );

    // 일반 채널에는 사용자 번호만 보낸다. 이메일·닉네임은 번호로 DB에서 찾는다.
    discordService.sendLog(`register success: user #${result.user.id}`);

    return NextResponse.json(
      {
        message: "회원가입이 완료되었습니다. 인증 메일을 확인해주세요.",
        ...result,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("register error:", error);
    return errorHandler(error);
  }
}
