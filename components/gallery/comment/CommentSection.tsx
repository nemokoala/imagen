"use client";

import { useServerMessage } from "@/lib/i18n/apiErrorMessages";
import { useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useUserStore } from "@/stores/userStore";
import { CommentForm } from "./CommentForm";
import { CommentItem } from "./CommentItem";
import { useGetCommentsQuery } from "@/queries/image/queries";
import {
  useCreateCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
} from "@/queries/image/mutations";
import { useModal } from "@/providers/ModalProvider";
import { usePushPermissionPrompt } from "@/hooks/use-push-permission-prompt";

interface CommentSectionProps {
  imageId: number;
}

export function CommentSection({ imageId }: CommentSectionProps) {
  const t = useTranslations("imageDetail.comments");
  const serverMessage = useServerMessage();
  const { isAuthenticated, user } = useUserStore();
  const { changeModalContent } = useModal();
  const [commentContent, setCommentContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);

  // TanStack Query hooks
  const { data: comments = [] } = useGetCommentsQuery(imageId);
  const createCommentMutation = useCreateCommentMutation(imageId);
  const updateCommentMutation = useUpdateCommentMutation(imageId);
  const deleteCommentMutation = useDeleteCommentMutation(imageId);
  const { offerForComment: offerPushPrompt } = usePushPermissionPrompt();

  const loading =
    createCommentMutation.isPending ||
    updateCommentMutation.isPending ||
    deleteCommentMutation.isPending;

  // 댓글 작성
  const handleCommentSubmit = async () => {
    if (!isAuthenticated) {
      toast.error(t("loginRequired"));
      return;
    }
    if (!commentContent.trim()) return;

    try {
      const response = await createCommentMutation.mutateAsync({
        content: commentContent,
      });
      if (response.success) {
        setCommentContent("");
        toast.success(serverMessage(response.message));
        // 답글이 달리면 알림이 가므로, 지금 웹 푸시를 켤지 묻는다(조건은 훅이 판정).
        // 성공 토스트보다 뒤에 띄워 버튼이 있는 토스트가 맨 앞에 오게 한다.
        offerPushPrompt();
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t("createError");
      toast.error(message);
    }
  };

  // 대댓글 작성
  const handleReplySubmit = async (parentId: number, replyContent: string) => {
    if (!isAuthenticated) {
      toast.error(t("loginRequired"));
      return;
    }
    if (!replyContent.trim()) return;

    try {
      const response = await createCommentMutation.mutateAsync({
        content: replyContent,
        parentId,
      });
      if (response.success) {
        toast.success(serverMessage(response.message));
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t("replyError");
      toast.error(message);
    }
  };

  // 댓글 수정
  const handleCommentEdit = async (commentId: number, editContent: string) => {
    if (!editContent.trim()) return;

    try {
      const response = await updateCommentMutation.mutateAsync({
        commentId,
        content: editContent,
      });
      if (response.success) {
        setEditingCommentId(null);
        toast.success(serverMessage(response.message));
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t("editError");
      toast.error(message);
    }
  };

  const showDeleteModal = (commentId: number) => {
    changeModalContent(
      {
        title: t("deleteModal.title"),
        content: t("deleteModal.content"),
        cancelable: true,
        confirmText: t("deleteModal.confirm"),
      },
      () => handleCommentDelete(commentId),
    );
  };

  // 댓글 삭제
  const handleCommentDelete = async (commentId: number) => {
    try {
      const response = await deleteCommentMutation.mutateAsync(commentId);
      if (response.success) {
        toast.success(serverMessage(response.message));
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t("deleteError");
      toast.error(message);
    }
  };

  return (
    <div className="space-y-6">
      {/* 댓글 작성 폼 */}
      {isAuthenticated && (
        <CommentForm
          commentContent={commentContent}
          setCommentContent={setCommentContent}
          onSubmit={handleCommentSubmit}
          loading={loading}
        />
      )}

      {/* 댓글 목록 */}
      <div className="space-y-6">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("empty")}</p>
        ) : (
          comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              currentUserId={user?.id}
              isAuthenticated={isAuthenticated}
              editingCommentId={editingCommentId}
              setEditingCommentId={setEditingCommentId}
              onReplySubmit={handleReplySubmit}
              onEdit={handleCommentEdit}
              onDelete={showDeleteModal}
              loading={loading}
            />
          ))
        )}
      </div>
    </div>
  );
}
