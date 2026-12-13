"use client";

import { ErrorState } from "@/components/common/ErrorState";
import { useState, useMemo, useCallback } from "react";
import { Search } from "lucide-react";
import { useGetUsersQuery } from "@/queries/admin/queries";
import { useUpdateUserCreditMutation } from "@/queries/admin/mutations";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ColumnDef, SortingState } from "@tanstack/react-table";
import { User } from "@/types/user.interfaces";
import { DataTable } from "@/components/ui/data-table";
import { CreditCell } from "@/components/admin/CreditCell";
import {
  AdminSectionHeader,
  AdminTableFooter,
} from "@/components/admin/AdminSection";

export function UserManagement() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [editingUserId, setEditingUserId] = useState<number | null>(null);
  const limit = 20;

  const sortBy = sorting.length > 0 ? sorting[0].id : "";
  const order = sorting.length > 0 ? (sorting[0].desc ? "desc" : "asc") : "";

  const { data, isLoading, error, refetch, isFetching } = useGetUsersQuery(
    page,
    limit,
    search,
    sortBy,
    order,
  );
  const updateCreditMutation = useUpdateUserCreditMutation();

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    // 검색 결과가 지금 페이지 수보다 적을 수 있으므로 첫 페이지부터 보여준다.
    setPage(1);
  };

  const handleCancelEdit = useCallback(() => {
    setEditingUserId(null);
  }, []);

  const handleSaveCredit = useCallback(
    async (userId: number, credits: number) => {
      try {
        await updateCreditMutation.mutateAsync({ userId, credits });
        toast.success("크레딧이 수정되었습니다.");
        setEditingUserId(null);
      } catch (error) {
        console.error(error);
        toast.error("크레딧 수정에 실패했습니다.");
      }
    },
    [updateCreditMutation],
  );

  const columns = useMemo<ColumnDef<User>[]>(
    () => [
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
        accessorKey: "email",
        header: "이메일",
        cell: ({ row }) => (
          <div className="max-w-64 truncate" title={row.original.email}>
            {row.original.email}
          </div>
        ),
      },
      {
        accessorKey: "nickname",
        header: "닉네임",
        cell: ({ row }) => (
          <div className="flex max-w-48 items-center gap-2">
            <span
              className="truncate font-medium"
              title={row.original.nickname}
            >
              {row.original.nickname}
            </span>
            {row.original.deletedAt && (
              <Badge
                variant="outline"
                className="shrink-0 text-muted-foreground"
              >
                탈퇴
              </Badge>
            )}
          </div>
        ),
      },
      {
        accessorKey: "credits",
        header: "크레딧",
        cell: ({ row }) => {
          const user = row.original;
          return (
            <CreditCell
              user={user}
              isEditing={editingUserId === user.id}
              onEdit={() => setEditingUserId(user.id)}
              onSave={(credits) => handleSaveCredit(user.id, credits)}
              onCancel={handleCancelEdit}
              isPending={updateCreditMutation.isPending}
            />
          );
        },
      },
      {
        accessorKey: "role",
        header: "역할",
        cell: ({ row }) =>
          row.original.role === "admin" ? (
            <Badge className="border-transparent bg-primary-soft text-primary-soft-foreground">
              관리자
            </Badge>
          ) : (
            <span className="text-muted-foreground">사용자</span>
          ),
      },
      {
        accessorKey: "provider",
        header: "로그인 방식",
        cell: ({ row }) => (
          <span className="text-muted-foreground">
            {row.original.provider === "kakao" ? "카카오" : "로컬"}
          </span>
        ),
      },
      {
        accessorKey: "createdAt",
        header: "가입일",
        cell: ({ row }) => (
          <span className="tabular-nums text-muted-foreground">
            {new Date(row.original.createdAt).toLocaleDateString("ko-KR")}
          </span>
        ),
      },
    ],
    [
      editingUserId,
      handleSaveCredit,
      handleCancelEdit,
      updateCreditMutation.isPending,
    ],
  );

  if (error) {
    return (
      <ErrorState
        message="유저 목록을 불러오지 못했습니다."
        onRetry={() => void refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div className="space-y-4">
      <AdminSectionHeader
        title="유저 관리"
        description="크레딧은 연필 버튼으로 바로 고칠 수 있습니다. Enter로 저장, Esc로 취소합니다."
      />

      {/* 입력할 때마다 목록을 다시 받는다. 이전 결과를 보여 주는 동안 표가 접히지 않는다. */}
      <form onSubmit={(e) => e.preventDefault()} className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="이메일 또는 닉네임으로 검색"
          value={search}
          onChange={handleSearchChange}
          className="pl-9"
          aria-label="유저 검색"
        />
      </form>

      <DataTable
        columns={columns}
        data={data?.users ?? []}
        sorting={sorting}
        onSortingChange={setSorting}
        manualSorting={true}
        isLoading={isLoading}
      />

      <AdminTableFooter
        summary={`총 ${(data?.pagination.total ?? 0).toLocaleString()}명`}
        page={page}
        totalPages={data?.pagination.totalPages ?? 1}
        onPageChange={setPage}
      />
    </div>
  );
}
