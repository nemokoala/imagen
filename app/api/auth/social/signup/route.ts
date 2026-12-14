import { NextRequest, NextResponse } from "next/server";
import { socialSignupService } from "@/lib/services/auth/socialSignupService";
import { readJsonBody } from "@/lib/http/requestBody";
import { errorHandler } from "@/lib/errors/errorHandler";
import { discordService } from "@/lib/services/logs/logService";

export const runtime = "nodejs";

/** 소셜 약관 동의 화면이 뜰 때 가입을 기다리는 소셜 계정이 있는지 묻는다. */
export async function GET() {
  try {
    return NextResponse.json({ pending: await socialSignupService.pending() });
  } catch (error) {
    return errorHandler(error);
  }
}

/** 약관에 동의하고 소셜(카카오·Google) 계정으로 가입한다. 가입하면 바로 로그인된다. */
export async function POST(req: NextRequest) {
  try {
    const user = await socialSignupService.complete(await readJsonBody(req));

    // 일반 채널이라 이메일·닉네임은 넣지 않고 ID만 보낸다.
    discordService.sendLog(`${user.provider} 가입 성공: user #${user.id}`);

    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return errorHandler(error);
  }
}
