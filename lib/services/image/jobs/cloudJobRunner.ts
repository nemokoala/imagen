import type { ImageJob } from "@/lib/generated/prisma";
import type { CloudModel } from "@/constants/model.constants";
import { ApiError } from "@/lib/errors/AppError";
import { ImageRatio } from "@/types/image.interfaces";
import type { ImageJob as ImageJobDto } from "@/types/imageJob.interfaces";
import { discordService } from "../../logs/logService";
import { runCloudModel } from "./cloudRunners";
import { StaleImageJobError, imageJobService } from "./imageJobService";
import { GenerationFailedError } from "./localServer";

// 계정 생성 검증 전까지 클라우드 모델 생성 성공 횟수를 서버 전체에서 제한한다. 프로세스가 다시 뜨면 0부터 센다.
const MAX_TOTAL_REQUESTS = 5;
let succeededCount = 0;

async function run(job: ImageJob, model: CloudModel) {
  try {
    const result = await runCloudModel({
      model,
      prompt: job.prompt,
      ratio: job.ratio as ImageRatio,
    });
    const image = await imageJobService.complete(job, result);
    succeededCount++;
    discordService.sendLog(
      `이미지 생성 성공 #${job.id} (남은 요청 횟수 ${MAX_TOTAL_REQUESTS - succeededCount}): ${process.env.NEXT_PUBLIC_BASE_URL}${image.imageUrl}`,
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
        `클라우드 이미지 생성 실패 #${job.id} (${model}): ${error.message}`,
      );
      await imageJobService.failRunning(job, error.message);
      return;
    }

    console.error(`[image-job] #${job.id} 예상하지 못한 오류:`, error);
    discordService.sendError(
      `클라우드 이미지 생성 오류 #${job.id}: ${error instanceof Error ? error.message : String(error)}`,
    );
    await imageJobService.failRunning(
      job,
      "이미지 생성 중 오류가 발생했습니다.",
    );
  }
}

/**
 * 클라우드 모델 생성. 로컬 모델처럼 생성 요청(ImageJob)으로 기록하지만 대기열에 세우지 않고,
 * 접수한 프로세스에서 곧바로 실행한다. GPU를 쓰지 않으니 직렬로 돌 이유가 없고,
 * 로컬 작업 뒤에서 기다리게 하면 몇 초면 끝날 생성이 수십 분 밀리기 때문이다.
 */
export const cloudJobRunner = {
  async submit(input: {
    userId: number;
    model: CloudModel;
    prompt: string;
    ratio: ImageRatio;
    categorySlugs: unknown;
  }): Promise<ImageJobDto> {
    if (succeededCount >= MAX_TOTAL_REQUESTS) {
      throw new ApiError(
        `테스트 요청 한도에 도달했습니다. (전체 ${MAX_TOTAL_REQUESTS}회)`,
        429,
        "RATE_LIMIT_EXCEEDED",
      );
    }

    const { job, dto } = await imageJobService.startCloudJob(input);
    // 응답을 기다리지 않는다. 결과와 실패는 작업 기록에 남고, 화면은 작업 상태를 조회하므로
    // 생성 중에 새로고침해도 이어서 볼 수 있다. 실패 기록마저 못 남기면 recoverStale이 환불한다.
    void run(job, input.model).catch((error) =>
      console.error(`[image-job] #${job.id} 클라우드 작업 기록 실패:`, error),
    );
    return dto;
  },
};
