"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";

/**
 * 표 안에서 읽기 상태의 숫자 자리에 그대로 겹쳐 뜨는 숫자 입력칸.
 * - 왼쪽을 입력칸 안쪽 여백(테두리 1px + px-3)만큼 당겨, 편집을 열어도 숫자가 제자리에 있다.
 * - 높이는 표 셀 규격(h-8)에 맞춘다.
 * - 오른쪽 위아래 화살표는 좁은 칸에서 숫자를 가리므로 숨긴다.
 */
export const INLINE_NUMBER_INPUT_CLASS =
  "-ml-cell-inset h-8 tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/**
 * 관리자 탭마다 같은 모양으로 쓰는 제목 줄. 오른쪽 버튼 자리는 늘 같은 높이(h-10)로 두어
 * "수정" ↔ "저장·취소"로 바뀌어도 제목과 아래 내용이 움직이지 않는다.
 */
export function AdminSectionHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold text-foreground">{title}</h2>
        {description && (
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div
          role="group"
          aria-label={title}
          className="flex h-10 shrink-0 items-center gap-2"
        >
          {actions}
        </div>
      )}
    </div>
  );
}

export function AdminSettingsHeader({
  title,
  description,
  canEdit,
  isEditing,
  isSaving,
  onEdit,
  onSave,
  onCancel,
}: {
  title: string;
  description: React.ReactNode;
  canEdit: boolean;
  isEditing: boolean;
  isSaving: boolean;
  onEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <AdminSectionHeader
      title={title}
      description={description}
      actions={
        isEditing ? (
          // 수정 버튼 자리에 취소를 배치해 실수로 두 번 눌러도 저장되지 않게 한다.
          <>
            <LoadingButton loading={isSaving} onClick={onSave}>
              저장
            </LoadingButton>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={isSaving}
            >
              취소
            </Button>
          </>
        ) : (
          <Button
            type="button"
            onClick={onEdit}
            disabled={!canEdit || isSaving}
          >
            수정
          </Button>
        )
      }
    />
  );
}

/**
 * 표 아래 줄. 왼쪽에 개수, 오른쪽에 페이지 이동을 둔다.
 * 페이지 숫자 칸은 폭을 고정해 자릿수가 바뀌어도 버튼이 밀리지 않는다.
 */
export function AdminTableFooter({
  summary,
  page,
  totalPages,
  onPageChange,
}: {
  summary: React.ReactNode;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex min-h-8 items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>{summary}</span>
      {totalPages > 1 && (
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="이전 페이지"
            onClick={() => onPageChange(Math.max(1, page - 1))}
            disabled={page <= 1}
          >
            <ChevronLeft />
          </Button>
          <span className="min-w-16 text-center tabular-nums text-foreground">
            {page} / {totalPages}
          </span>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="다음 페이지"
            onClick={() => onPageChange(Math.min(totalPages, page + 1))}
            disabled={page >= totalPages}
          >
            <ChevronRight />
          </Button>
        </div>
      )}
    </div>
  );
}
