import { NextResponse } from "next/server";
import { llmSettingsService } from "@/lib/services/admin/llmSettingsService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export interface PromptEnhancementSettings {
  enhanceEnabled: boolean;
}

// 공개 API - 관리자가 프롬프트 보정을 허용했는지만 노출한다(인증 불필요).
// 생성·편집 폼이 보정 체크박스를 잠글지 정하는 용도라 provider/model은 내보내지 않는다.
// 화면이 잠그지 않아도 서버가 실행할 때 다시 확인하므로 이 값은 안내용이다.
export async function GET() {
  try {
    const { promptEnhanceEnabled } = await llmSettingsService.getLlmSettings();
    return NextResponse.json({
      enhanceEnabled: promptEnhanceEnabled,
    } satisfies PromptEnhancementSettings);
  } catch (error) {
    return errorHandler(error);
  }
}
