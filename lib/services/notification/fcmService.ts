import { prisma } from "@/lib/prisma";
import { initFirebaseAdmin } from "@/lib/firebaseAdmin";
import { NotificationType } from "@/lib/generated/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { FCM_TOKEN_MAX_LENGTH } from "@/constants/notification.constants";

export const fcmService = {
  /**
   * FCM 전송
   */
  async sendFCM(
    userId: number,
    type: NotificationType,
    message: string,
    link?: string,
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { fcmToken: true },
    });

    if (!user?.fcmToken) {
      return;
    }

    let title = "새로운 알림";
    if (type === NotificationType.LIKE) title = "좋아요 알림";
    if (type === NotificationType.COMMENT) title = "댓글 알림";
    if (type === NotificationType.GENERATION_DONE) title = "이미지 생성 완료";
    if (type === NotificationType.GENERATION_FAILED) title = "이미지 생성 실패";

    try {
      // Lazy init to ensure "The default Firebase app does not exist" error is avoided
      await initFirebaseAdmin()
        .messaging()
        .send({
          token: user.fcmToken,
          data: {
            title,
            body: message,
            icon: "/icon.png",
            link: link || "",
          },
          android: {
            priority: "high",
          },
          apns: {
            payload: {
              aps: {
                contentAvailable: true,
              },
            },
          },
        });
      console.log("FCM Send: ${userId} - ${type} - ${message}");
    } catch (error) {
      console.error("FCM Send Error:", error);
      // TODO: 토큰이 유효하지 않은 경우 처리 로직 (예: DB에서 토큰 삭제)
    }
  },

  /**
   * 사용자 FCM 토큰 업데이트
   */
  async updateFCMToken(userId: number, token: unknown) {
    // 요청 본문 값이 그대로 들어온다. 문자열이 아닌 값이 아래 where에 들어가면 Prisma가 필터로 해석해
    // 다른 계정들의 토큰까지 지운다. 그래서 쿼리 전에 문자열인지와 길이를 본다.
    if (typeof token !== "string" || !token) {
      throw new ApiError("토큰이 없습니다.", 400);
    }
    if (token.length > FCM_TOKEN_MAX_LENGTH) {
      throw new ApiError("토큰 형식이 올바르지 않습니다.", 400);
    }

    // 이미 사용 중인 토큰 삭제
    await prisma.user.updateMany({
      where: { fcmToken: token },
      data: { fcmToken: null },
    });

    // 토큰 업데이트. deletedAt 조건: 탈퇴와 겹쳐도 익명화한 행에 기기 토큰을 다시 쓰지 않는다.
    const { count } = await prisma.user.updateMany({
      where: { id: userId, deletedAt: null },
      data: { fcmToken: token },
    });
    if (count !== 1) {
      throw new ApiError(
        "탈퇴했거나 없는 계정입니다.",
        401,
        "ACCOUNT_NOT_FOUND",
      );
    }
  },
};
