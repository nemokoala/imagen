import * as Sentry from "@sentry/nextjs";
import { ImageJobKind, type ImageJob } from "@/lib/generated/prisma";
import { captureUnexpectedError } from "@/lib/errors/errorHandler";
import { withSentryLink } from "@/lib/sentry/eventLink";
import type { CloudModel } from "@/constants/model.constants";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob as ImageJobDto } from "@/types/imageJob.interfaces";
import { discordService } from "../../logs/logService";
import { runCloudEdit, runCloudModel } from "./cloudRunners";
import { StaleImageJobError, imageJobService } from "./imageJobService";
import type { EditUploads } from "./jobInputs";
import { enhanceJobPrompt } from "./jobPromptEnhancer";
import { GenerationFailedError } from "./localServer";

// 응답을 보낸 뒤에도 도는 작업이라 요청의 사용자 정보에 기대지 않고 직접 붙인다.
const sentryContextOf = (job: ImageJob, model: CloudModel) => ({
  tags: { area: "image-job", model },
  contexts: { imageJob: { id: job.id, kind: job.kind } },
  user: { id: String(job.userId) },
});

async function run(job: ImageJob, model: CloudModel) {
  try {
    // 보정 시간(Gemini 30초, Ollama 61초까지)과 공급자 호출 제한(cloudRunners의 CLOUD_TIMEOUT_MS)을 합쳐도
    // 워커의 STALE_RUNNING_MS(15분)보다 충분히 짧아야 recoverStale이 실행 중인 작업을 실패 처리하지 않는다.
    const enhancedPrompt = await enhanceJobPrompt(job, {
      reportError: (error) =>
        captureUnexpectedError(error, sentryContextOf(job, model)),
    });
    const prompt = enhancedPrompt ?? job.prompt;
    // 편집은 저장해 둔 입력 이미지로 실행하고, 결과 비율은 원본을 따른다(작업의 ratio는 접수 때 둔 1:1이다).
    const result =
      job.kind === ImageJobKind.EDIT
        ? await runCloudEdit({ model, prompt, inputs: job.inputs })
        : await runCloudModel({
            model,
            prompt,
            ratio: job.ratio as ImageRatio,
          });
    const image = await imageJobService.complete(job, {
      ...result,
      enhancedPrompt: enhancedPrompt ?? undefined,
    });
    discordService.sendLog(
      `클라우드 이미지 ${job.kind === ImageJobKind.EDIT ? "편집" : "생성"} 성공 #${job.id} (${model}): ${process.env.NEXT_PUBLIC_BASE_URL}${image.imageUrl}`,
    );
  } catch (error) {
    if (error instanceof StaleImageJobError) {
      // 기록하기 전에 재시작 복구가 실패 처리·환불한 작업이다. 크레딧을 이미 돌려줬으므로 결과를 버린다.
      console.warn(
        `[image-job] #${job.id} 이미 정리된 클라우드 작업이라 결과를 버림`,
      );
      return;
    }

    if (error instanceof GenerationFailedError) {
      console.warn(`[image-job] #${job.id} 클라우드 생성 실패:`, error.message);
      discordService.sendError(
        `클라우드 이미지 ${job.kind === ImageJobKind.EDIT ? "편집" : "생성"} 실패 #${job.id} (${model}): ${error.message}`,
      );
      await imageJobService.failRunning(job, error.message);
      return;
    }

    console.error(`[image-job] #${job.id} 예상하지 못한 오류:`, error);
    // 공급자 오류는 GenerationFailedError로 바뀌어 위에서 걸러진다. 여기까지 온 것만 Sentry로 보낸다.
    const sentryEventId = Sentry.captureException(
      error,
      sentryContextOf(job, model),
    );
    discordService.sendError(
      withSentryLink(
        `클라우드 이미지 생성 오류 #${job.id}: ${error instanceof Error ? error.message : String(error)}`,
        sentryEventId,
      ),
    );
    await imageJobService.failRunning(
      job,
      "이미지 생성 중 오류가 발생했습니다.",
    );
  }
}

// 응답을 기다리지 않는다. 결과와 실패는 작업 기록에 남고, 화면은 작업 상태를 조회하므로
// 생성 중에 새로고침해도 이어서 볼 수 있다. 실패 기록마저 못 남기면 recoverStale이 환불한다.
function runInBackground(job: ImageJob, model: CloudModel) {
  void run(job, model).catch((error) => {
    console.error(`[image-job] #${job.id} 클라우드 작업 기록 실패:`, error);
    Sentry.captureException(error, sentryContextOf(job, model));
  });
}

/**
 * 클라우드 모델 생성. 로컬 모델처럼 생성 요청(ImageJob)으로 기록하지만 대기열에 세우지 않고,
 * 접수한 프로세스에서 곧바로 실행한다. GPU를 쓰지 않으니 직렬로 돌 이유가 없고,
 * 로컬 작업 뒤에서 기다리게 하면 몇 초면 끝날 생성이 수십 분 밀리기 때문이다.
 * 하루 한도(관리자 설정)는 접수 트랜잭션 안에서 imageJobService가 확인한다.
 */
export const cloudJobRunner = {
  async submit(input: {
    userId: number;
    model: CloudModel;
    prompt: string;
    ratio: ImageRatio;
    categorySlugs: unknown;
    enhancePrompt?: boolean;
  }): Promise<ImageJobDto> {
    const { job, dto } = await imageJobService.startCloudJob(input);
    runInBackground(job, input.model);
    return dto;
  },

  /**
   * 클라우드 모델 편집. 생성과 같이 접수 즉시 실행한다. 입력 이미지는 접수할 때 디스크에 저장하고,
   * 작업이 끝나면(성공·실패 모두) imageJobService가 지운다.
   */
  async submitEdit(input: {
    userId: number;
    model: CloudModel;
    prompt: string;
    uploads: EditUploads;
    enhancePrompt?: boolean;
  }): Promise<ImageJobDto> {
    const { job, dto } = await imageJobService.startCloudEditJob(input);
    runInBackground(job, input.model);
    return dto;
  },
};
