import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { readJsonBody } from "@/lib/http/requestBody";
import { authService } from "@/lib/services/auth/authService";
import { categoryService } from "@/lib/services/category/categoryService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";

/**
 * POST /api/categories/suggest
 * 프롬프트 기반 카테고리 추천 (AI 분석). 요청마다 유료 LLM을 부르므로 로그인한 사용자만 쓴다.
 */
export async function POST(request: NextRequest) {
  try {
    const userId = await authService.getUserIdFromCookie(await cookies());
    const body = await readJsonBody(request);

    const suggestedCategories =
      await categoryService.suggestCategoriesFromPrompt(userId, body?.prompt);

    return NextResponse.json({
      success: true,
      data: suggestedCategories,
    });
  } catch (error) {
    return errorHandler(error);
  }
}
