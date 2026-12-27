import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { fcmService } from "./fcmService";
import { NotificationType } from "@/lib/generated/prisma";
import { AUTHOR_SELECT, toPublicAuthor } from "@/lib/user/withdrawn";

interface CreateNotificationData {
  userId: number;
  actorId: number;
  type: NotificationType;
  message: string;
  imageId?: number;
  commentId?: number;
}

export const notificationService = {
  /**
   * 알림 생성
   */
  async createNotification(data: CreateNotificationData) {
    const { userId, actorId, type, message, imageId, commentId } = data;

    // 본인에게는 알림을 보내지 않음
    if (userId === actorId) {
      return;
    }

    // 탈퇴한 사람의 이미지·댓글은 남으므로 좋아요·댓글이 계속 달린다. 읽을 사람이 없는 알림은 만들지 않는다.
    const recipient = await prisma.user.findUnique({
      where: { id: userId },
      select: { deletedAt: true },
    });
    if (!recipient || recipient.deletedAt) {
      return;
    }

    await prisma.notification.create({
      data: {
        userId,
        actorId,
        type,
        message,
        imageId,
        commentId,
      },
    });

    // FCM 전송 (비동기 처리, 실패해도 무방함)
    let link = "/";
    if (imageId) {
      link = `/image/${imageId}`;
    }

    fcmService
      .sendFCM(userId, type, message, link)
      .catch((err) => console.error("FCM 전송 실패:", err));
  },

  /**
   * 행위자가 없는 시스템 알림(예약 생성 완료·실패)
   */
  async createSystemNotification(data: {
    userId: number;
    type: NotificationType;
    message: string;
    imageId?: number;
  }) {
    const { userId, type, message, imageId } = data;

    await prisma.notification.create({
      data: { userId, type, message, imageId },
    });

    fcmService
      .sendFCM(
        userId,
        type,
        message,
        imageId ? `/image/${imageId}` : "/generate",
      )
      .catch((err) => console.error("FCM 전송 실패:", err));
  },

  /**
   * 푸시 없이 알림 목록에만 남기는 시스템 알림(예: 출석 보상).
   * 사용자가 앱을 보고 있는 순간 생기고 화면에서 이미 결과를 보여주므로 FCM을 보내지 않는다.
   */
  async createSilentSystemNotification(data: {
    userId: number;
    type: NotificationType;
    message: string;
  }) {
    await prisma.notification.create({ data });
  },

  /**
   * 내 알림 목록 조회(최신순).
   * 헤더 팝업이 1분마다 부르므로 늘 limit만큼만 읽는다. 다음 페이지는 앞 페이지 마지막 행의 id(커서)부터
   * 읽어, 그사이 알림이 새로 오거나 지워지거나 읽음으로 바뀌어도 줄이 겹치거나 빠지지 않는다.
   */
  async getNotifications(
    userId: number,
    {
      cursor,
      limit,
      unreadOnly,
    }: { cursor: number | null; limit: number; unreadOnly: boolean },
  ) {
    // 한 줄 더 읽어 다음 페이지가 있는지 안다.
    const rows = await prisma.notification.findMany({
      where: {
        userId,
        ...(cursor !== null ? { id: { lt: cursor } } : {}),
        ...(unreadOnly ? { isRead: false } : {}),
      },
      orderBy: { id: "desc" },
      take: limit + 1,
      include: {
        actor: { select: AUTHOR_SELECT },
        image: {
          select: {
            id: true,
            imageUrl: true,
          },
        },
      },
    });

    const page = rows.slice(0, limit);
    return {
      // 탈퇴한 사람이 보낸 알림은 남으므로 보낸 사람을 "탈퇴한 사용자"로 바꿔 보낸다.
      notifications: page.map(({ actor, ...notification }) => ({
        ...notification,
        actor: actor ? toPublicAuthor(actor) : null,
      })),
      nextCursor: rows.length > limit ? page[page.length - 1].id : null,
    };
  },

  /**
   * 알림 읽음 처리
   */
  async markAsRead(notificationId: number, userId: number) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new ApiError("알림을 찾을 수 없습니다.", 404);
    }

    if (notification.userId !== userId) {
      throw new ApiError("권한이 없습니다.", 403);
    }

    await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    });
  },

  /**
   * 모든 알림 읽음 처리
   */
  async markAllAsRead(userId: number) {
    await prisma.notification.updateMany({
      where: {
        userId,
        isRead: false,
      },
      data: { isRead: true },
    });
  },

  /**
   * 특정 이미지와 관련된 알림 읽음 처리
   */
  async markAsReadByImageId(imageId: number, userId: number) {
    await prisma.notification.updateMany({
      where: {
        userId,
        imageId,
        isRead: false,
      },
      data: { isRead: true },
    });
  },

  /**
   * 읽지 않은 알림 개수 조회
   */
  async getUnreadCount(userId: number) {
    const count = await prisma.notification.count({
      where: {
        userId,
        isRead: false,
      },
    });

    return count;
  },

  /**
   * 알림 삭제
   */
  async deleteNotification(notificationId: number, userId: number) {
    const notification = await prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new ApiError("알림을 찾을 수 없습니다.", 404);
    }

    if (notification.userId !== userId) {
      throw new ApiError("권한이 없습니다.", 403);
    }

    await prisma.notification.delete({
      where: { id: notificationId },
    });
  },

  /**
   * 모든 알림 삭제
   */
  async deleteAllNotifications(userId: number) {
    await prisma.notification.deleteMany({
      where: {
        userId,
      },
    });
  },
};
