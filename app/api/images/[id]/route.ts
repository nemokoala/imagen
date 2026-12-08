import { NextRequest, NextResponse } from "next/server";
import { imageService } from "@/lib/services/image/imageService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";
import { ApiError } from "@/lib/errors/AppError";
import { ADJACENT_PER_SIDE } from "@/constants/image.constants";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;
    const imageId = parseInt(id);

    if (!id) {
      return NextResponse.json(
        { error: "이미지 ID가 필요합니다." },
        { status: 400 },
      );
    }

    const cookieStore = await cookies();
    // 다른 이미지 목록 API처럼 액세스 토큰이 만료됐으면 갱신까지 한다. 상세 페이지가 서버에서 로그인 여부를
    // 확정하지 못했을 때 이웃 이미지의 isLiked를 이 API로 다시 받는다(useGetAdjacentImagesQuery).
    const currentUserId =
      await authService.tryGetUserFromCookieOrRefresh(cookieStore);

    const image = await imageService.getImageById(imageId, currentUserId);

    if (!image) {
      return NextResponse.json(
        { error: "이미지를 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    // 이전/다음 이미지 가져오기
    const { prevImages, nextImages } = await imageService.getAdjacentImages(
      imageId,
      ADJACENT_PER_SIDE,
      currentUserId,
    );

    return NextResponse.json(
      {
        success: true,
        image,
        prevImages,
        nextImages,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("Get image by id error:", error);
    return errorHandler(error);
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const resolvedParams = await params;
    const id = resolvedParams.id;

    if (!id) {
      return NextResponse.json(
        { error: "이미지 ID가 필요합니다." },
        { status: 400 },
      );
    }

    // 인증 확인 및 사용자 정보 가져오기
    const cookieStore = await cookies();
    const currentUserId = await authService.getUserIdFromCookie(cookieStore);
    const currentUser = await authService.findUserById(currentUserId);

    if (!currentUser) {
      throw new ApiError("사용자를 찾을 수 없습니다.", 404, "USER_NOT_FOUND");
    }

    // 이미지 정보 가져오기
    const image = await imageService.getImageById(parseInt(id));

    if (!image) {
      return NextResponse.json(
        { error: "이미지를 찾을 수 없습니다." },
        { status: 404 },
      );
    }

    // 권한 확인: 본인 이미지이거나 어드민인 경우만 삭제 가능
    const isOwner = image.userId === currentUserId;
    const isAdmin = currentUser.role === "admin";

    if (!isOwner && !isAdmin) {
      throw new ApiError("이미지를 삭제할 권한이 없습니다.", 403, "FORBIDDEN");
    }

    await imageService.deleteImage(parseInt(id));

    return NextResponse.json(
      {
        success: true,
        message: "이미지가 삭제되었습니다.",
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("Delete image error:", error);
    return errorHandler(error);
  }
}
