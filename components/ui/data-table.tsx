"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getSortedRowModel,
  SortingState,
  OnChangeFn,
} from "@tanstack/react-table";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { PlainButton } from "@/components/ui/plain-button";
import { Skeleton } from "@/components/ui/skeleton";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  manualSorting?: boolean;
  /** 첫 데이터를 받기 전이면 "결과가 없습니다" 대신 자리 표시 행을 그린다. */
  isLoading?: boolean;
  loadingRows?: number;
}

// 본문 셀의 최소 높이. 셀 안 입력칸·버튼은 모두 h-8로 맞추므로(h-8 + 위아래 패딩)
// 글자만 있는 읽기 상태와 입력칸이 들어간 편집 상태의 행 높이가 같다.
const BODY_CELL_CLASS = "h-12 px-3";

export function DataTable<TData, TValue>({
  columns,
  data,
  sorting: externalSorting,
  onSortingChange: externalOnSortingChange,
  manualSorting = false,
  isLoading = false,
  loadingRows = 5,
}: DataTableProps<TData, TValue>) {
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);

  const sorting =
    externalSorting !== undefined ? externalSorting : internalSorting;
  const setSorting = externalOnSortingChange ?? setInternalSorting;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    manualSorting,
    state: {
      sorting,
    },
  });

  const rows = table.getRowModel().rows;

  return (
    <div className="relative w-full overflow-x-auto rounded-xl border border-border bg-card">
      <Table>
        <TableHeader className="bg-muted/50">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id} className="hover:bg-transparent">
              {headerGroup.headers.map((header) => {
                const canSort = header.column.getCanSort();
                const direction = header.column.getIsSorted();
                const SortIcon = direction === "asc" ? ArrowUp : ArrowDown;
                return (
                  <TableHead
                    key={header.id}
                    aria-sort={
                      !header.isPlaceholder &&
                      header.column.getSortIndex() === 0 &&
                      direction
                        ? direction === "asc"
                          ? "ascending"
                          : "descending"
                        : undefined
                    }
                    className="group px-3 text-xs text-muted-foreground"
                  >
                    {/* 정렬할 수 있는 열은 키보드로도 누를 수 있게 버튼으로 둔다 */}
                    {!header.isPlaceholder &&
                      (canSort ? (
                        <PlainButton
                          onClick={header.column.getToggleSortingHandler()}
                          className="flex items-center gap-1 rounded-sm select-none transition-colors hover:text-foreground"
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                          <span
                            aria-hidden
                            className="flex w-4 flex-shrink-0 items-center justify-center"
                          >
                            {direction ? (
                              <SortIcon className="w-3 h-3 text-foreground" />
                            ) : (
                              <ArrowUpDown className="w-3 h-3 opacity-0 transition-opacity group-hover:opacity-50 group-focus-within:opacity-50" />
                            )}
                          </span>
                        </PlainButton>
                      ) : (
                        <div className="flex items-center gap-1">
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </div>
                      ))}
                  </TableHead>
                );
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {rows.length ? (
            rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                className="hover:bg-accent/40"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className={BODY_CELL_CLASS}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : isLoading ? (
            Array.from({ length: loadingRows }, (_, index) => (
              <TableRow key={index} className="hover:bg-transparent">
                {columns.map((_, columnIndex) => (
                  <TableCell key={columnIndex} className={BODY_CELL_CLASS}>
                    <Skeleton className="h-4 w-full max-w-24" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow className="hover:bg-transparent">
              <TableCell
                colSpan={columns.length}
                className="h-24 text-center text-muted-foreground"
              >
                결과가 없습니다.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
