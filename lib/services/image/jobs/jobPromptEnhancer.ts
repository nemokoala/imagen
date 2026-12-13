import { ImageJobKind, type ImageJob } from "@/lib/generated/prisma";
import { PROMPT_ENHANCE_MAX_LENGTH } from "@/constants/prompt.constants";
import { llmService } from "../../llmService";
import { keepsImageSlots } from "../../prompt/imageSlots";
import { isSamePrompt } from "../../prompt/promptEnhancement";
import { imageJobService } from "./imageJobService";
import { parseEditInputs } from "./jobInputs";

interface EnhanceHooks {
  /** 로컬 작업의 진행 메시지. 클라우드 작업은 진행 메시지를 갱신하지 않으므로 넘기지 않는다. */
  onProgress?: (message: string) => Promise<void>;
  /** 원문으로 이어 가는 보정 실패를 알린다. 요청 밖에서 돌아 작업을 아는 호출부가 사용자를 붙여 보낸다. */
  reportError: (error: unknown) => void;
}

/**
 * 사용자가 켠 프롬프트 보정을 실행할 때 한다. 생성·편집에 쓸 프롬프트를 돌려주고, 보정하지 않으면 null이다.
 * 생성은 자세한 묘사로, 편집은 요청한 변경을 구체적으로 적은 지시문으로 보정한다.
 *
 * 번역과 같은 이유로 접수 때가 아니라 실행할 때 한다. 보정 LLM(Ollama)이 AI 서버에 있을 수 있고,
 * 접수 응답을 LLM 호출만큼 늦추지 않기 위해서다. 보정은 부가 기능이라 실패하면 원문으로 이어 간다.
 * 보정 때문에 작업이 실패하거나 환불되지 않는다.
 */
export async function enhanceJobPrompt(
  job: ImageJob,
  hooks: EnhanceHooks,
): Promise<string | null> {
  if (!job.enhancePrompt) return null;

  // 재시도·재시작 때는 앞서 보정한 결과를 그대로 쓴다. 다시 부르면 다른 결과가 나와,
  // ComfyUI에 이미 제출한 작업(externalId)은 실제 이미지와 저장하는 보정 결과가 어긋난다.
  // 같은 이유로 제출한 뒤에는 보정 결과가 없어도(그때 원문으로 제출했다) 새로 보정하지 않는다.
  if (job.enhancedPrompt || job.externalId) return job.enhancedPrompt;

  const original = job.prompt.trim();
  if (original.length > PROMPT_ENHANCE_MAX_LENGTH) return null;

  // 관리자 스위치는 접수 때가 아니라 여기서 본다. 끄면 이미 대기 중인 작업과 폼을 거치지 않은 요청에도 바로 적용된다.
  // 설정을 읽지 못하면 보정 실패와 같이 원문으로 이어 간다.
  let enabled: boolean;
  try {
    enabled = await llmService.isPromptEnhanceEnabled();
  } catch (error) {
    console.error(`[image-job] #${job.id} 보정 설정 확인 실패, 원문 사용`);
    hooks.reportError(error);
    return null;
  }
  if (!enabled) return null;

  const isEdit = job.kind === ImageJobKind.EDIT;
  await hooks.onProgress?.(
    isEdit
      ? "편집 지시문을 보정하는 중입니다..."
      : "프롬프트를 보정하는 중입니다...",
  );
  let enhanced: string | null;
  try {
    enhanced = isEdit
      ? await llmService.enhanceEditInstruction(
          original,
          Boolean(parseEditInputs(job.inputs)?.mask),
        )
      : await llmService.enhancePrompt(original);
  } catch (error) {
    console.error(`[image-job] #${job.id} 프롬프트 보정 실패, 원문 사용`);
    hooks.reportError(error);
    return null;
  }
  if (!enhanced || isSamePrompt(enhanced, original)) return null;
  // <imageN>은 편집에서 원본·참고 이미지를 가리키는 표시라 편집만 본다. 생성 프롬프트에는 의미가 없다.
  // 말로 쓴 이미지 번호를 표시로 바꾸는 일은 뒤의 영어 변환이 한다(imageSlots.ts).
  if (isEdit && !keepsImageSlots(original, enhanced)) {
    return null;
  }

  await imageJobService.setEnhancedPrompt(job, enhanced);
  return enhanced;
}
