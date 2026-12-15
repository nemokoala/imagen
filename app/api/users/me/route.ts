import { NextResponse } from "next/server";
import { authService } from "@/lib/services/auth/authService";
import { withdrawalService } from "@/lib/services/auth/withdrawalService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readFormDataBody } from "@/lib/http/requestBody";
import { clientIpFrom } from "@/lib/http/clientIp";
import { cookies } from "next/headers";

export const runtime = "nodejs";

export async function GET() {
  const cookieStore = await cookies();
  try {
    const userId = await authService.getUserIdFromCookie(cookieStore);
    const user = await authService.getUserInfoById(userId);
    return NextResponse.json(user);
  } catch (error) {
    return errorHandler(error);
  }
}

export async function PATCH(request: Request) {
  const cookieStore = await cookies();
  try {
    const userId = await authService.getUserIdFromCookie(cookieStore);
    const formData = await readFormDataBody(request);
    const nickname = formData.get("nickname") as string | null;
    const imageFile = formData.get("image") as File | null;
    // 서비스 안내 메일 수신. 보내지 않았거나 다른 값이면 바꾸지 않는다.
    const emailNotice = formData.get("emailNotice");

    let profileImageUrl: string | undefined;

    if (imageFile) {
      profileImageUrl = await authService.saveProfileImageToFileSystem(
        imageFile,
        userId,
      );
    }

    const updatedUser = await authService.updateUserProfile(userId, {
      ...(nickname && { nickname }),
      ...(profileImageUrl && { profileImageUrl }),
      ...((emailNotice === "true" || emailNotice === "false") && {
        emailNoticeAgreed: emailNotice === "true",
      }),
    });

    return NextResponse.json(updatedUser);
  } catch (error) {
    return errorHandler(error);
  }
}

/** 회원 탈퇴. 비밀번호가 있는 계정은 body의 password로 다시 확인한다. */
export async function DELETE(request: Request) {
  const cookieStore = await cookies();
  try {
    const userId = await authService.getUserIdFromCookie(cookieStore);
    const body: { password?: unknown } = await request.json().catch(() => ({}));

    await withdrawalService.withdraw(
      userId,
      {
        password: typeof body.password === "string" ? body.password : undefined,
      },
      {
        ip: clientIpFrom(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );
    // 세션 행은 탈퇴 트랜잭션에서 모두 지웠다. 이 브라우저의 쿠키만 지운다.
    await authService.logout();

    return NextResponse.json({ success: true });
  } catch (error) {
    return errorHandler(error);
  }
}
