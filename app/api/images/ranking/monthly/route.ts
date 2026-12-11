import { NextResponse } from "next/server";
import { imageService } from "@/lib/services/image/imageService";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readPagination } from "@/lib/http/pagination";

import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const { limit } = readPagination(searchParams, { defaultLimit: 10 });

    const cookieStore = await cookies();
    const currentUserId =
      await authService.tryGetUserFromCookieOrRefresh(cookieStore);

    const images = await imageService.getMonthlyRankingImages(
      limit,
      currentUserId,
    );

    return NextResponse.json({
      success: true,
      images,
    });
  } catch (error: unknown) {
    return errorHandler(error);
  }
}
