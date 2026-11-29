"use client";

import { useGetUserCommentsInfiniteQuery } from "@/queries/user/queries";
import { formatDistanceToNow } from "date-fns";
import { ko } from "date-fns/locale";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Image as ImageIcon, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";
import { useInView } from "react-intersection-observer";

interface UserCommentListProps {
  userId: number;
  /** 빈 목록 시 문구 (본인/타인 구분) */
  nickname?: string;
  isOwnProfile?: boolean;
}

// 행은 카드로 띄우지 않고 한 테두리 안에서 구분선으로 나눈다(대기열 기록 목록과 같은 모양).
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
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useGetUserCommentsInfiniteQuery(userId, 10);

  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView && hasNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, fetchNextPage]);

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

  if (isError) {
    return (
      <Card className="border-destructive/30 bg-destructive/5 p-8 text-center">
        <p className="text-sm font-medium text-destructive">
          댓글을 불러오는 중 오류가 발생했습니다.
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          잠시 후 다시 시도해 주세요.
        </p>
      </Card>
    );
  }

  const comments = data?.pages.flatMap((page) => page.comments) || [];

  if (comments.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border px-6 py-12 text-center">
        <p className="text-sm font-medium text-foreground">
          {isOwnProfile
            ? "아직 작성한 댓글이 없어요."
            : `${nickname ?? "이 사용자"}님이 작성한 댓글이 없어요.`}
        </p>
        {isOwnProfile && (
          <p className="mt-1 text-sm text-muted-foreground">
            갤러리에서 마음에 드는 이미지에 댓글을 남겨 보세요.
          </p>
        )}
      </div>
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
        <div ref={ref} className="flex justify-center py-6">
          {isFetchingNextPage ? (
            <Loader2 className="size-5 animate-spin text-muted-foreground" />
          ) : (
            <div className="h-5" />
          )}
        </div>
      )}
    </div>
  );
}
