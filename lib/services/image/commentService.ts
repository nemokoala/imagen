import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/errors/AppError";
import { NotificationType } from "@/lib/generated/prisma";
import { notificationService } from "@/lib/services/notification/notificationService";
import { AUTHOR_SELECT, toPublicAuthor } from "@/lib/user/withdrawn";

export interface CreateCommentData {
  userId: number;
  imageId: number;
  content: string;
  parentId?: number | null;
}

export interface UpdateCommentData {
  content: string;
}

export interface CommentWithUser {
  id: number;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  userId: number;
  imageId: number;
  parentId: number | null;
  user: {
    id: number;
    nickname: string;
    profileImageUrl: string | null;
  };
  replies: CommentWithUser[];
  image?: {
    id: number;
    imageUrl: string;
  };
}

// 댓글 작성자. 탈퇴한 계정의 자리 표시 닉네임이 나가지 않게 toCommentDto가 "탈퇴한 사용자"로 바꾼다.
const COMMENT_AUTHOR = { select: AUTHOR_SELECT } as const;

type CommentRow = Omit<CommentWithUser, "user" | "replies"> & {
  user: Parameters<typeof toPublicAuthor>[0];
  replies?: CommentRow[];
};

function toCommentDto(comment: CommentRow): CommentWithUser {
  return {
    ...comment,
    user: toPublicAuthor(comment.user),
    replies: (comment.replies ?? []).map(toCommentDto),
  };
}

export const commentService = {
  /**
   * 이미지의 댓글 목록 조회 (최상위 댓글만)
   */
  async getCommentsByImageId(imageId: number): Promise<CommentWithUser[]> {
    if (isNaN(imageId)) {
      throw new ApiError("유효하지 않은 이미지 ID입니다.", 400);
    }

    const comments = await prisma.imageComment.findMany({
      where: {
        imageId,
        parentId: null, // 최상위 댓글만 조회 (대댓글 제외)
      },
      include: {
        user: COMMENT_AUTHOR,
        replies: {
          include: {
            user: COMMENT_AUTHOR,
          },
          orderBy: {
            createdAt: "asc",
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    return comments.map(toCommentDto);
  },

  /**
   * 특정 유저가 작성한 댓글 목록 조회 (페이지네이션 적용)
   */
  async getCommentsByUserId(
    userId: number,
    page: number = 1,
    limit: number = 10,
  ) {
    const skip = (page - 1) * limit;

    const [total, comments] = await Promise.all([
      prisma.imageComment.count({
        where: { userId },
      }),
      prisma.imageComment.findMany({
        where: {
          userId,
        },
        include: {
          user: COMMENT_AUTHOR,
          image: {
            select: {
              id: true,
              imageUrl: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip,
        take: limit,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      comments: comments.map(toCommentDto),
      totalCount: total,
      currentPage: page,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  },

  /**
   * 댓글 작성
   */
  async createComment(data: CreateCommentData): Promise<CommentWithUser> {
    const { userId, imageId, content, parentId } = data;

    if (isNaN(imageId)) {
      throw new ApiError("유효하지 않은 이미지 ID입니다.", 400);
    }

    if (!content || content.trim().length === 0) {
      throw new ApiError("댓글 내용을 입력해주세요.", 400);
    }

    // 이미지 존재 확인
    const image = await prisma.generatedImage.findUnique({
      where: { id: imageId },
    });

    if (!image) {
      throw new ApiError("이미지를 찾을 수 없습니다.", 404);
    }

    // 대댓글인 경우 부모 댓글 확인
    let parentComment = null;
    if (parentId) {
      parentComment = await prisma.imageComment.findUnique({
        where: { id: parentId },
      });

      if (!parentComment || parentComment.imageId !== imageId) {
        throw new ApiError("유효하지 않은 부모 댓글입니다.", 400);
      }
    }

    const comment = await prisma.imageComment.create({
      data: {
        userId,
        imageId,
        content: content.trim(),
        parentId: parentId || null,
      },
      include: {
        user: COMMENT_AUTHOR,
        replies: {
          include: {
            user: COMMENT_AUTHOR,
          },
        },
      },
    });

    try {
      // 알림 생성
      // 1. 대댓글인 경우 부모 댓글 작성자에게 알림
      if (parentComment && parentComment.userId !== userId) {
        await notificationService.createNotification({
          userId: parentComment.userId, // 받는 사람 (부모 댓글 작성자)
          actorId: userId, // 보낸 사람 (대댓글 작성자)
          type: NotificationType.COMMENT,
          imageId: imageId,
          commentId: comment.id,
          message: `${comment.user.nickname}님이 회원님의 댓글에 답글을 남겼습니다.`,
        });
      }

      // 2. 이미지 주인에게 알림 (부모 댓글 작성자와 다른 경우에만)
      const isParentCommentAuthorImageOwner =
        parentComment?.userId === image.userId;

      if (image.userId !== userId && !isParentCommentAuthorImageOwner) {
        await notificationService.createNotification({
          userId: image.userId, // 받는 사람 (이미지 주인)
          actorId: userId, // 보낸 사람 (댓글 작성자)
          type: NotificationType.COMMENT,
          imageId: imageId,
          commentId: comment.id,
          message: `${comment.user.nickname}님이 회원님의 이미지에 댓글을 남겼습니다.`,
        });
      }
    } catch (error) {
      console.error("알림 생성 중 오류 발생:", error);
      // 알림 생성 실패가 댓글 작성을 막지 않도록 함
    }

    return toCommentDto(comment);
  },

  /**
   * 댓글 수정
   */
  async updateComment(
    commentId: number,
    userId: number,
    data: UpdateCommentData,
  ): Promise<CommentWithUser> {
    if (isNaN(commentId)) {
      throw new ApiError("유효하지 않은 댓글 ID입니다.", 400);
    }

    if (!data.content || data.content.trim().length === 0) {
      throw new ApiError("댓글 내용을 입력해주세요.", 400);
    }

    // 댓글 소유자 확인
    const comment = await prisma.imageComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new ApiError("댓글을 찾을 수 없습니다.", 404);
    }

    if (comment.userId !== userId) {
      throw new ApiError("댓글을 수정할 권한이 없습니다.", 403);
    }

    const updatedComment = await prisma.imageComment.update({
      where: { id: commentId },
      data: {
        content: data.content.trim(),
      },
      include: {
        user: COMMENT_AUTHOR,
        replies: {
          include: {
            user: COMMENT_AUTHOR,
          },
        },
      },
    });

    return toCommentDto(updatedComment);
  },

  /**
   * 댓글 삭제
   */
  async deleteComment(commentId: number, userId: number): Promise<void> {
    if (isNaN(commentId)) {
      throw new ApiError("유효하지 않은 댓글 ID입니다.", 400);
    }

    // 댓글 소유자 확인
    const comment = await prisma.imageComment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new ApiError("댓글을 찾을 수 없습니다.", 404);
    }

    if (comment.userId !== userId) {
      throw new ApiError("댓글을 삭제할 권한이 없습니다.", 403);
    }

    await prisma.imageComment.delete({
      where: { id: commentId },
    });
  },
};
