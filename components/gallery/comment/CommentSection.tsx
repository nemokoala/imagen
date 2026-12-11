"use client";

import { useState } from "react";
import { toast } from "sonner";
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
      toast.error("로그인이 필요합니다.");
      return;
    }
    if (!commentContent.trim()) return;

    try {
      const response = await createCommentMutation.mutateAsync({
        content: commentContent,
      });
      if (response.success) {
        setCommentContent("");
        toast.success(response.message);
        // 답글이 달리면 알림이 가므로, 지금 웹 푸시를 켤지 묻는다(조건은 훅이 판정).
        // 성공 토스트보다 뒤에 띄워 버튼이 있는 토스트가 맨 앞에 오게 한다.
        offerPushPrompt();
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "댓글 작성 중 오류가 발생했습니다.";
      toast.error(message);
    }
  };

  // 대댓글 작성
  const handleReplySubmit = async (parentId: number, replyContent: string) => {
    if (!isAuthenticated) {
      toast.error("로그인이 필요합니다.");
      return;
    }
    if (!replyContent.trim()) return;

    try {
      const response = await createCommentMutation.mutateAsync({
        content: replyContent,
        parentId,
      });
      if (response.success) {
        toast.success(response.message);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "답글 작성 중 오류가 발생했습니다.";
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
        toast.success(response.message);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "댓글 수정 중 오류가 발생했습니다.";
      toast.error(message);
    }
  };

  const showDeleteModal = (commentId: number) => {
    changeModalContent(
      {
        title: "댓글 삭제 확인",
        content: "댓글을 삭제하시겠습니까?",
        cancelable: true,
        confirmText: "삭제",
      },
      () => handleCommentDelete(commentId),
    );
  };

  // 댓글 삭제
  const handleCommentDelete = async (commentId: number) => {
    try {
      const response = await deleteCommentMutation.mutateAsync(commentId);
      if (response.success) {
        toast.success(response.message);
      }
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : "댓글 삭제 중 오류가 발생했습니다.";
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
          <p className="text-sm text-muted-foreground">
            아직 댓글이 없어요. 첫 댓글을 남겨 보세요.
          </p>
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
