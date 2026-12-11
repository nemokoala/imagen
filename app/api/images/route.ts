import { NextRequest, NextResponse } from "next/server";
import { imageService } from "@/lib/services/image/imageService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readPagination } from "@/lib/http/pagination";

import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userIdParam = searchParams.get("userId");
    const userId = userIdParam ? parseInt(userIdParam) : undefined;
    const { page, limit } = readPagination(searchParams, { defaultLimit: 20 });
    const categoryParam = searchParams.get("category");
    const search = searchParams.get("search") || undefined;
    const sortBy = searchParams.get("sortBy") || undefined;
    const order = searchParams.get("order") === "asc" ? "asc" : "desc";
    const ratio = searchParams.get("ratio") || undefined;

    // 콤마로 구분된 카테고리를 배열로 변환
    const categories = categoryParam
      ? categoryParam.split(",").filter((c) => c.trim())
      : undefined;

    const cookieStore = await cookies();
    const currentUserId =
      await authService.tryGetUserFromCookieOrRefresh(cookieStore);

    const result = await imageService.getAllImages(
      page,
      limit,
      userId,
      categories,
      currentUserId,
      search,
      sortBy,
      order,
      ratio,
    );

    return NextResponse.json(
      {
        success: true,
        ...result,
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    console.error("Get images error:", error);
    return errorHandler(error);
  }
}
