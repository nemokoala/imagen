import { NextRequest, NextResponse } from "next/server";
import { readJsonBody } from "@/lib/http/requestBody";
import { clientIpFrom } from "@/lib/http/clientIp";
import { authService } from "@/lib/services/auth/authService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { discordService } from "@/lib/services/logs/logService";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await readJsonBody(req);

    const user = await authService.login(email, password, {
      ip: clientIpFrom(req.headers),
      userAgent: req.headers.get("user-agent"),
    });

    // 일반 채널에는 사용자 번호만 보낸다. 이메일·닉네임은 번호로 DB에서 찾는다.
    discordService.sendLog(`로그인 성공: user #${user.id}`);

    return NextResponse.json(
      {
        message: "로그인이 완료되었습니다.",
        user,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("로그인 에러:", error);
    return errorHandler(error);
  }
}
