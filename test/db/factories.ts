import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma";
import { creditSettingsService } from "@/lib/services/admin/creditSettingsService";
import type { ImageRunResult } from "@/lib/services/image/jobs/imageJobService";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";

/** 가입 화면에서 필수 항목에 모두 동의하고 선택 항목(안내 메일)은 고르지 않은 값 */
export const REQUIRED_CONSENT = {
  ageConfirmed: true,
  termsAgreed: true,
  privacyAgreed: true,
  emailNotice: false,
} as const;

/**
 * 테스트 사용자. 이메일 도메인(@example.test)으로 실제 DB에 새지 않았는지 확인할 수 있다.
 * 원장을 거치지 않고 잔액을 넣으므로 원장 도입 전부터 있던 계정과 같다(첫 변경 때 기초 잔액 행이 생긴다).
 */
export function createUser(credits = 100) {
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `user-${suffix}@example.test`,
      nickname: `user-${suffix}`,
      credits,
    },
  });
}

export async function creditsOf(userId: number): Promise<number> {
  const { credits } = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { credits: true },
  });
  return credits;
}

/** 서비스를 거치지 않고 작업 행을 바로 만든다(크레딧은 차감하지 않는다). 기본은 Z-Image 대기 작업이다. */
export function createJobRow(
  data: Partial<Prisma.ImageJobUncheckedCreateInput> & { userId: number },
) {
  return prisma.imageJob.create({
    data: {
      model: Model.Z_IMAGE,
      prompt: "테스트 프롬프트",
      ratio: ImageRatio.RATIO_1_1,
      creditCost: 10,
      expiresAt: new Date(Date.now() + 60 * 60_000),
      ...data,
    },
  });
}

/**
 * 생성 요청을 비우고 크레딧 설정을 기본값으로 되돌린다. 대기열 가져가기·복구·하루 한도는
 * 모든 사용자의 작업을 보므로 테스트마다 비워야 서로 섞이지 않는다.
 * 설정 행은 운영처럼 미리 만들어 둔다(행이 없을 때의 동작은 creditSettingsService 테스트가 본다).
 */
export async function resetImageJobState() {
  // 원장 행이 작업을 Restrict로 가리키므로 원장부터 비운다. 원장 시작 표시도 지워 모든 계정을
  // "원장 도입 전" 상태로 돌린다(잔액은 그대로라 대사가 어긋나지 않는다).
  await prisma.creditTransaction.deleteMany();
  await prisma.user.updateMany({ data: { creditLedgerStartedAt: null } });
  await prisma.imageJob.deleteMany();
  await prisma.creditSettings.deleteMany();
  await creditSettingsService.getCreditSettings();
}

/** complete()가 저장할 실제 PNG. 썸네일 생성까지 거치므로 sharp가 읽을 수 있어야 한다. */
export async function pngResult(
  overrides: Partial<ImageRunResult> = {},
): Promise<ImageRunResult> {
  const buffer = await sharp({
    create: {
      width: 16,
      height: 16,
      channels: 3,
      background: { r: 0, g: 0, b: 0 },
    },
  })
    .png()
    .toBuffer();
  return { buffer, size: "1024x1024", ...overrides };
}
