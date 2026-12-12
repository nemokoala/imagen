"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { Trash2 } from "lucide-react";
import { useGetGalleryImagesQuery } from "@/queries/image/queries";
import { useDeleteImageMutation } from "@/queries/image/mutations";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useModal } from "@/providers/ModalProvider";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import {
  AdminSectionHeader,
  AdminTableFooter,
} from "@/components/admin/AdminSection";

// TImage type inference from query hook
type TImage = NonNullable<
  ReturnType<typeof useGetGalleryImagesQuery>["data"]
>["images"][number];

export function ImageManagement() {
  const [page, setPage] = useState(1);
  const [sorting, setSorting] = useState<SortingState>([]);
  const limit = 20;
  const { changeModalContent } = useModal();

  const sortBy = sorting.length > 0 ? sorting[0].id : undefined;
  const order =
    sorting.length > 0 ? (sorting[0].desc ? "desc" : "asc") : undefined;

  const { data, isLoading, error, refetch, isFetching } =
    useGetGalleryImagesQuery(page, limit, undefined, sortBy, order);
  const { mutateAsync: deleteImage, isPending: isDeleting } =
    useDeleteImageMutation();

  const handleDelete = useCallback(
    async (imageId: number) => {
      try {
        await deleteImage(imageId);
        toast.success("이미지가 삭제되었습니다.");
        // 마지막 페이지의 마지막 한 장을 지우면 빈 페이지가 되므로 앞 페이지로 간다.
        if (data && data.images?.length === 1 && page > 1) {
          setPage(page - 1);
        }
      } catch (error) {
        console.error(error);
        toast.error("이미지 삭제에 실패했습니다.");
      }
    },
    [deleteImage, data, page],
  );

  const showDeleteModal = useCallback(
    (imageId: number) => {
      changeModalContent(
        {
          title: "이미지 삭제 확인",
          content: "정말로 이 이미지를 삭제하시겠습니까?",
          cancelable: true,
          confirmText: "삭제",
        },
        () => handleDelete(imageId),
      );
    },
    [changeModalContent, handleDelete],
  );

  const columns = useMemo<ColumnDef<TImage>[]>(
    () => [
      {
        accessorKey: "imageUrl",
        header: "이미지",
        enableSorting: false,
        cell: ({ row }) => (
          <Link
            href={`/image/${row.original.id}`}
            aria-label={`${row.original.id}번 이미지 보기`}
            className="relative block size-10 overflow-hidden rounded-md bg-muted outline-none ring-offset-2 ring-offset-card transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image
              src={row.original.imageUrl}
              alt=""
              fill
              className="object-cover"
              sizes="40px"
            />
          </Link>
        ),
      },
      {
        accessorKey: "id",
        header: "ID",
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: "user",
        header: "사용자",
        cell: ({ row }) => (
          <div className="max-w-36">
            <div
              className="truncate font-medium"
              title={row.original.user.nickname}
            >
              {row.original.user.nickname}
            </div>
            <div className="text-xs tabular-nums text-muted-foreground">
              ID {row.original.user.id}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "prompt",
        header: "프롬프트",
        // 긴 프롬프트가 표를 옆으로 늘리지 않게 한 줄로 자르고, 전체는 마우스를 올리면 보인다.
        cell: ({ row }) => (
          <div className="max-w-md truncate" title={row.original.prompt}>
            {row.original.prompt}
          </div>
        ),
      },
      {
        accessorKey: "model",
        header: "모델",
        cell: ({ row }) => (
          <span className="text-muted-foreground">{row.original.model}</span>
        ),
      },
      {
        accessorKey: "likeCount",
        header: "좋아요",
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.likeCount || 0}</span>
        ),
      },
      {
        accessorKey: "commentCount",
        header: "댓글",
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.commentCount || 0}</span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "생성일",
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {format(new Date(row.original.createdAt), "yyyy.MM.dd HH:mm")}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">작업</span>,
        enableSorting: false,
        cell: ({ row }) => (
          <Button
            size="icon-sm"
            variant="ghost"
            aria-label={`${row.original.id}번 이미지 삭제`}
            className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            disabled={isDeleting}
            onClick={() => showDeleteModal(row.original.id)}
          >
            <Trash2 />
          </Button>
        ),
      },
    ],
    [isDeleting, showDeleteModal],
  );

  if (error) {
    return (
      <ErrorState
        message="이미지 목록을 불러오지 못했습니다."
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div className="space-y-4">
      <AdminSectionHeader
        title="이미지 관리"
        description="갤러리에 올라간 이미지입니다. 썸네일을 누르면 상세 화면으로 갑니다."
      />

      <DataTable
        columns={columns}
        data={data?.images ?? []}
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting={true}
        isLoading={isLoading}
      />

      <AdminTableFooter
        summary={`총 ${(data?.totalCount ?? 0).toLocaleString()}개`}
        page={page}
        totalPages={data?.totalPages ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
}
