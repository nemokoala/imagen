export interface Notification {
  id: number;
  userId: number;
  /** 생성 완료·실패 같은 시스템 알림은 행위자가 없다. */
  actor: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  } | null;
  type:
    "LIKE" | "COMMENT" | "GENERATION_DONE" | "GENERATION_FAILED" | "ATTENDANCE";
  message: string;
  isRead: boolean;
  image?: {
    id: number;
    imageUrl: string;
  };
  createdAt: string;
}

export interface NotificationsResponse {
  notifications: Notification[];
  /** 필터와 상관없는 전체 안 읽은 수 */
  unreadCount: number;
  /** 다음 페이지를 읽을 커서. 마지막 페이지면 null이다. */
  nextCursor: number | null;
}

/** 프로필 알림 탭의 필터 */
export type NotificationFilter = "all" | "unread";
