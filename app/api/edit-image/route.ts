import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { authService } from "@/lib/services/auth/authService";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import { editRequestService } from "@/lib/services/image/editRequestService";
import { cloudJobRunner } from "@/lib/services/image/jobs/cloudJobRunner";
import { imageJobService } from "@/lib/services/image/jobs/imageJobService";
import { imageJobWorker } from "@/lib/services/image/jobs/imageJobWorker";
import { isLocalModel } from "@/constants/model.constants";
import { ApiError } from "@/lib/errors/AppError";
import { errorHandler } from "@/lib/errors/errorHandler";
import { readFormDataBody } from "@/lib/http/requestBody";
import { promptSafetyService } from "@/lib/services/image/promptSafetyService";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// 편집도 생성처럼 생성 요청으로 접수하고 바로 응답한다. 로컬 모델(Qwen)은 대기열에 넣어 AI 서버가
// 꺼져 있어도 받아 두고, 클라우드 모델(Nano Banana)은 접수한 프로세스가 곧바로 실행한다.
export async function POST(req: NextRequest) {
  try {
    const cookieStore = await cookies();
    const userId = await authService.getUserIdFromCookie(cookieStore);

    const form = await readFormDataBody(req);
    const model = editRequestService.parseModel(form.get("model"));
    await creditSettingsService.assertModelEnabled(model);
    // 입력을 읽거나 크레딧을 잡기 전에 막는다.
    editRequestService.assertMaskAllowed(model, form.get("mask"));

    const prompt = form.get("prompt");
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new ApiError("편집 지시문이 필요합니다.", 400, "PROMPT_REQUIRED");
    }
    await promptSafetyService.assertAllowed(prompt, model);

    const source = await editRequestService.readImage(form.get("source"), true);
    if (!source) {
      throw new ApiError("원본 이미지가 필요합니다.", 400, "IMAGE_REQUIRED");
    }
    const referenceEntries = form
      .getAll("reference")
      .filter((value) => value !== null);
    editRequestService.assertReferenceCount(referenceEntries.length);
    const references = (
      await Promise.all(
        referenceEntries.map((value) =>
          editRequestService.readImage(value, true),
        ),
      )
    ).filter((item) => item !== undefined);
    const mask = await editRequestService.readImage(form.get("mask"), false);
    if (mask && mask.mimeType !== "image/png") {
      throw new ApiError(
        "편집 영역 마스크는 PNG여야 합니다.",
        400,
        "INVALID_MASK_TYPE",
      );
    }
    editRequestService.assertImageSlots(prompt, references.length);

    const request = {
      userId,
      prompt: prompt.trim(),
      uploads: { source, references, mask },
      // 화면 기본값은 켜짐이지만, 값을 보내지 않는 요청은 예전처럼 보정하지 않는다.
      enhancePrompt: form.get("enhancePrompt") === "true",
    };
    let job;
    if (isLocalModel(model)) {
      job = await imageJobService.enqueueEdit({ ...request, model });
      imageJobWorker.wake();
    } else {
      job = await cloudJobRunner.submitEdit({ ...request, model });
    }

    return NextResponse.json({ success: true, job }, { status: 202 });
  } catch (error) {
    return errorHandler(error);
  }
}
