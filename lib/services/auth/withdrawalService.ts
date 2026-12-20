import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { prisma } from "@/lib/prisma";
import { ImageJobStatus, type Prisma } from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { creditService } from "@/lib/services/credit/creditService";
import { deleteEditInputs } from "@/lib/services/image/jobs/jobInputs";
import { discordService } from "@/lib/services/logs/logService";
import {
  passwordAttemptService,
  type AttemptOrigin,
} from "@/lib/services/auth/passwordAttemptService";
import { trustedBrowser } from "@/lib/services/auth/trustedBrowser";
import {
  anonymizeActorMessage,
  withdrawnPlaceholders,
} from "@/lib/user/withdrawn";

export const WITHDRAWAL_CANCEL_REASON = "회원 탈퇴로 취소했습니다.";

const activeJobError = () =>
  new ApiError(
    "생성 중인 이미지가 있어 지금은 탈퇴할 수 없습니다. 생성이 끝난 뒤 다시 시도해주세요.",
    409,
    "ACTIVE_IMAGE_JOB",
  );

/**
 * 대기 중인 생성 요청을 취소한다. 환불 행은 사용자 행을 잠근 뒤에 남긴다(refundCanceledJobs).
 * 작업 행 → 사용자 행 순서로 잠근다. closeWithRefund·워커의 실패 처리(failRunning)와 같은 순서다.
 * 생성 접수(createJob)는 반대로 사용자 행 → 작업 insert 순서라, 같은 사용자의 접수와 탈퇴가 동시에 들면
 * MySQL이 한쪽을 데드락(P2034)으로 되돌릴 수 있다. 한쪽만 실패하고 상태는 어긋나지 않으며,
 * 응답은 errorHandler가 409 "잠시 후 다시 시도"로 바꾼다. 순서를 뒤집으면 closeWithRefund·failRunning과
 * 엇갈리므로 그대로 둔다.
 */
async function cancelPendingJobs(tx: Prisma.TransactionClient, userId: number) {
  const pending = await tx.imageJob.findMany({
    where: { userId, status: ImageJobStatus.PENDING },
    select: { id: true, userId: true, creditCost: true, inputs: true },
  });
  if (pending.length === 0) return pending;

  const { count } = await tx.imageJob.updateMany({
    where: {
      id: { in: pending.map(({ id }) => id) },
      status: ImageJobStatus.PENDING,
    },
    data: {
      status: ImageJobStatus.CANCELED,
      error: WITHDRAWAL_CANCEL_REASON,
      progress: null,
      finishedAt: new Date(),
    },
  });
  // 조회와 취소 사이에 워커가 가져갔다. 그 작업은 실행 중이라 취소할 수 없다.
  if (count !== pending.length) throw activeJobError();
  return pending;
}

/**
 * 실행 중이거나 그 사이 새로 접수된 작업이 있으면 탈퇴를 멈춘다.
 * 실행 중인 작업은 끝날 때 이미지를 저장하거나(complete) 크레딧을 돌려주므로(failRunning),
 * 탈퇴한 계정에 이미지·크레딧이 다시 생기지 않게 끝날 때까지 기다리게 한다.
 * 잠금 읽기(FOR UPDATE)여야 앞의 findMany 스냅숏이 아니라 그 뒤에 커밋된 작업까지 보인다.
 */
async function assertNoActiveJobs(
  tx: Prisma.TransactionClient,
  userId: number,
) {
  const active = await tx.$queryRaw<{ id: number }[]>`
    SELECT id FROM ImageJob
    WHERE userId = ${userId} AND status IN ('PENDING', 'RUNNING')
    LIMIT 1 FOR UPDATE`;
  if (active.length > 0) throw activeJobError();
}

/**
 * 개인정보를 지우고 탈퇴 시각을 남긴다. email·nickname은 NOT NULL UNIQUE라 자리 표시 값을 넣는다.
 * 원래 이메일과 카카오·구글 ID를 비워야 같은 이메일·소셜 계정으로 다시 가입할 수 있다.
 * deletedAt 조건이 있어 동시에 두 번 눌러도 한 번만 바뀐다.
 */
async function anonymizeUser(tx: Prisma.TransactionClient, userId: number) {
  const { count } = await tx.user.updateMany({
    where: { id: userId, deletedAt: null },
    data: {
      ...withdrawnPlaceholders(userId, randomUUID()),
      password: null,
      kakaoId: null,
      googleId: null,
      fcmToken: null,
      profileImageUrl: null,
      // 이메일을 자리 표시 값으로 바꾸므로 안내 메일 동의도 지운다. 가입 약관 동의 기록(termsAgreedAt)은
      // 생성 요청·출석 기록처럼 남겨 둔다.
      emailNoticeAgreedAt: null,
      // 잔액은 여기서 0으로 만들지 않는다. 원장에 소멸 행을 남기며 creditService가 0으로 만든다.
      role: "user",
      deletedAt: new Date(),
    },
  });
  if (count !== 1) {
    throw new ApiError("이미 탈퇴한 계정입니다.", 409, "ALREADY_WITHDRAWN");
  }
}

/** 세션·인증 메일 토큰·로그인 실패 기록(IP·브라우저 정보)·받은 알림을 지운다. 다시 쓸 일이 없는 개인 기록이다. */
async function removePersonalRecords(
  tx: Prisma.TransactionClient,
  userId: number,
) {
  await tx.refreshToken.deleteMany({ where: { userId } });
  await tx.emailVerificationToken.deleteMany({ where: { userId } });
  await tx.loginAttempt.deleteMany({ where: { userId } });
  await tx.notification.deleteMany({ where: { userId } });
}

/**
 * 남에게 보낸 좋아요·댓글 알림은 받은 사람의 기록이라 남기되, 문구에 박힌 닉네임을 지운다.
 * 바뀐 문구는 알림 종류마다 하나씩이라 같은 문구끼리 묶어 한 번에 고친다.
 */
async function anonymizeSentNotifications(
  tx: Prisma.TransactionClient,
  userId: number,
) {
  const sent = await tx.notification.findMany({
    where: { actorId: userId },
    select: { id: true, message: true },
  });

  const idsByMessage = new Map<string | null, number[]>();
  for (const { id, message } of sent) {
    const anonymized = anonymizeActorMessage(message);
    idsByMessage.set(anonymized, [...(idsByMessage.get(anonymized) ?? []), id]);
  }

  for (const [message, ids] of idsByMessage) {
    // 형식을 알 수 없는 문구는 닉네임이 남을 수 있어 알림째 지운다.
    if (message === null) {
      await tx.notification.deleteMany({ where: { id: { in: ids } } });
    } else {
      await tx.notification.updateMany({
        where: { id: { in: ids } },
        data: { message },
      });
    }
  }
}

/** 프로필 사진 폴더를 지운다. 생성 이미지(images/)는 갤러리에 남기므로 건드리지 않는다. */
async function removeProfileUploads(userId: number) {
  const uploadBaseDir =
    process.env.UPLOAD_PATH || join(process.cwd(), "uploads");
  try {
    await rm(join(uploadBaseDir, "profiles", String(userId)), {
      recursive: true,
      force: true,
    });
  } catch (error) {
    console.error("[withdrawal] 프로필 사진 삭제 실패:", userId, error);
  }
}

export const withdrawalService = {
  /**
   * 회원 탈퇴. User 행은 지우지 않고 개인정보만 지운다(익명화).
   * 행을 지우면 생성 요청·출석 기록(환불·지급 근거)이 cascade로 함께 사라지기 때문이다.
   * 크레딧 원장 행도 남긴다. 금액·작업 번호만 있고 개인정보가 없으며, 원장이 사용자 행을 Restrict로 묶어 지울 수도 없다.
   * 생성한 이미지·댓글·좋아요는 남고, 화면에는 작성자가 "탈퇴한 사용자"로 보인다.
   */
  async withdraw(
    userId: number,
    { password }: { password?: string },
    origin: AttemptOrigin = { ip: null, userAgent: null },
  ): Promise<void> {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.deletedAt) {
      throw new ApiError(
        "이미 탈퇴했거나 없는 계정입니다.",
        404,
        "USER_NOT_FOUND",
      );
    }
    // 관리자가 모두 탈퇴하면 관리자 화면에 들어갈 사람이 없어진다.
    if (user.role === "admin") {
      throw new ApiError(
        "관리자 계정은 탈퇴할 수 없습니다.",
        403,
        "ADMIN_CANNOT_WITHDRAW",
      );
    }
    // 열어 둔 화면을 다른 사람이 누르는 경우를 막는다. 소셜(카카오·구글) 계정은 비밀번호가 없어 확인하지 않는다.
    // 라우트가 로그인 쿠키로 확인한 사용자라 늘 신뢰 칸에 센다. 로그인했던 브라우저의 로그인 실패와 합쳐 세고,
    // 그 칸이 잠기면 여기서도 429다. 이메일만 아는 사람의 로그인 실패(익명 칸)는 탈퇴를 막지 않는다.
    if (user.password) {
      if (!password) {
        throw new ApiError(
          "비밀번호를 입력해주세요.",
          400,
          "PASSWORD_REQUIRED",
        );
      }
      const matches = await passwordAttemptService.verify(
        { id: user.id, password: user.password },
        password,
        origin,
        trustedBrowser.proofFromSession(userId),
      );
      if (!matches) {
        throw new ApiError(
          "비밀번호가 일치하지 않습니다.",
          400,
          "INVALID_PASSWORD",
        );
      }
    }

    const canceledJobs = await prisma.$transaction(async (tx) => {
      const canceled = await cancelPendingJobs(tx, userId);
      await assertNoActiveJobs(tx, userId);
      await anonymizeUser(tx, userId);
      // 취소한 작업은 다른 취소처럼 환불 행을 남긴 뒤, 남은 잔액 전부를 소멸 행으로 남긴다.
      // 결과 잔액은 0으로 같지만, 취소한 작업마다 환불 기록이 있어 "취소 = 환불"이 원장에서도 맞는다.
      for (const job of canceled) await creditService.refundJob(tx, job);
      await creditService.forfeitOnWithdrawal(tx, userId);
      await removePersonalRecords(tx, userId);
      await anonymizeSentNotifications(tx, userId);
      return canceled;
    });

    // 파일은 되돌릴 수 없으므로 커밋한 뒤에 지운다. 실패해도 탈퇴는 그대로 둔다.
    await Promise.all(canceledJobs.map((job) => deleteEditInputs(job.inputs)));
    await removeProfileUploads(userId);
    void discordService.sendLog(`회원 탈퇴: 사용자 ID ${userId}`);
  },
};
