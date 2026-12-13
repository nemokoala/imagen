"use client";

import { useGetUserCommentsInfiniteQuery } from "@/queries/user/queries";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import Link from "next/link";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { ProfileListFooter } from "./ProfileListFooter";

interface UserCommentListProps {
  userId: number;
  /** 빈 목록 시 문구 (본인/타인 구분) */
  nickname?: string;
  isOwnProfile?: boolean;
}

// 행은 카드로 띄우지 않고 한 테두리 안에서 구분선으로 나눈다(생성 요청 목록과 같은 모양).
const LIST_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

export function UserCommentList({
  userId,
  nickname,
  isOwnProfile = true,
}: UserCommentListProps) {
  const {
    data,
    isLoading,
    isError,
    refetch,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = useGetUserCommentsInfiniteQuery(userId, 10);

  if (isLoading) {
    return (
      <ul className={LIST_CLASS} aria-busy="true" aria-label="댓글 로딩 중">
        {[...Array(5)].map((_, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-2.5">
            <Skeleton className="size-10 shrink-0 rounded-md" />
            <Skeleton className="h-4 flex-1 max-w-md" />
            <Skeleton className="h-3 w-12" />
          </li>
        ))}
      </ul>
    );
  }

  if (isError && !isFetchNextPageError) {
    return (
      <ErrorState
        message="댓글을 불러오지 못했습니다."
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  const comments = data?.pages.flatMap((page) => page.comments) || [];

  if (comments.length === 0) {
    return (
      <EmptyState
        title={
          isOwnProfile
            ? "아직 작성한 댓글이 없어요."
            : (nickname ?? "이 사용자") + "님이 작성한 댓글이 없어요."
        }
        description={
          isOwnProfile
            ? "갤러리에서 마음에 드는 이미지에 댓글을 남겨 보세요."
            : undefined
        }
      />
    );
  }

  return (
    <div className="w-full">
      <ul className={LIST_CLASS}>
        {comments.map((comment) => (
          <li key={comment.id}>
            <Link
              href={`/image/${comment.imageId}`}
              className="flex items-center gap-3 px-4 py-2.5 outline-none transition-colors hover:bg-accent/60 focus-visible:bg-accent/60"
            >
              <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                {comment.image ? (
                  <Image
                    src={comment.image.imageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="40px"
                  />
                ) : (
                  <ImageIcon
                    aria-hidden
                    className="absolute inset-0 m-auto size-4 text-muted-foreground"
                  />
                )}
              </div>
              <p
                className="min-w-0 flex-1 truncate text-sm text-foreground"
                title={comment.content}
              >
                {comment.content}
              </p>
              <time
                dateTime={new Date(comment.createdAt).toISOString()}
                className="shrink-0 text-xs text-muted-foreground"
              >
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                  locale: ko,
                })}
              </time>
            </Link>
          </li>
        ))}
      </ul>

      {hasNextPage && (
        <ProfileListFooter
          fetchNextPage={fetchNextPage}
          isFetching={isFetching}
          isFetchingNextPage={isFetchingNextPage}
          isFetchNextPageError={isFetchNextPageError}
        />
      )}
    </div>
  );
}
