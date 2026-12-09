// app/api/generate-image/route.ts
import { NextRequest, NextResponse } from "next/server";
import { readJsonBody } from "@/lib/http/requestBody";
import { authService } from "@/lib/services/auth/authService";
import { cookies } from "next/headers";
import { errorHandler } from "@/lib/errors/errorHandler";
import { ApiError } from "@/lib/errors/AppError";
import { ImageRatio } from "@/types/image.interfaces";
import { imageJobService } from "@/lib/services/image/jobs/imageJobService";
import { imageJobWorker } from "@/lib/services/image/jobs/imageJobWorker";
import { cloudJobRunner } from "@/lib/services/image/jobs/cloudJobRunner";
import { isCloudModel, isLocalModel } from "@/constants/model.constants";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import { promptSafetyService } from "@/lib/services/image/promptSafetyService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// 모든 모델을 생성 요청(ImageJob)으로 접수하고 바로 202로 응답한다. 화면은 작업 상태를 조회하므로
// 생성 중에 새로고침해도 진행 상황과 결과를 이어서 볼 수 있다.
export async function POST(req: NextRequest) {
  try {
    const { prompt, model, categories, ratio, enhancePrompt } =
      await readJsonBody(req);
    const imageRatio = Object.values(ImageRatio).includes(ratio)
      ? (ratio as ImageRatio)
      : ImageRatio.RATIO_1_1;

    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new ApiError("프롬프트가 필요합니다.", 400, "PROMPT_REQUIRED");
    }
    if (
      typeof model !== "string" ||
      (!isLocalModel(model) && !isCloudModel(model))
    ) {
      throw new ApiError("지원하지 않는 모델입니다.", 400, "INVALID_MODEL");
    }

    await creditSettingsService.assertModelEnabled(model);

    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    await promptSafetyService.assertAllowed(prompt, model);

    const request = {
      userId,
      prompt,
      ratio: imageRatio,
      categorySlugs: categories,
      // 화면 기본값은 켜짐이지만, 값을 보내지 않는 요청은 예전처럼 보정하지 않는다.
      enhancePrompt: enhancePrompt === true,
    };

    // 로컬 모델은 대기열에 세워 워커가 처리하고, 클라우드 모델은 접수와 함께 바로 실행한다.
    if (isLocalModel(model)) {
      const job = await imageJobService.enqueue({ ...request, model });
      imageJobWorker.wake();
      return NextResponse.json({ success: true, job }, { status: 202 });
    }

    const job = await cloudJobRunner.submit({ ...request, model });
    return NextResponse.json({ success: true, job }, { status: 202 });
  } catch (error: unknown) {
    console.error("Image generation error:", error);
    return errorHandler(error);
  }
}
