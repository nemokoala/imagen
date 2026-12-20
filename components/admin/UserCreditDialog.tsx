"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, CircleDashed } from "lucide-react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DataTable } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingButton } from "@/components/ui/loading-button";
import { ErrorState } from "@/components/common/ErrorState";
import { AdminTableFooter } from "@/components/admin/AdminSection";
import { useAdminCreditTransactionsQuery } from "@/queries/admin/creditLedger";
import { useUpdateUserCreditMutation } from "@/queries/admin/mutations";
import {
  ADMIN_CREDIT_MAX,
  ADMIN_CREDIT_MEMO_MAX,
} from "@/lib/credit/adminAdjustment";
import { adjustFormPreview, adjustTargetValue } from "@/lib/credit/adjustForm";
import {
  creditAmountStyle,
  creditRefundReasonKey,
  creditTransactionTitleKey,
  type CreditRefundReasonKey,
  type CreditTransactionTitleKey,
} from "@/lib/credit/transactionView";
import { cn } from "@/lib/utils";
import type {
  AdminCreditTransaction,
  CreditLedgerCheck,
  CreditLedgerIssue,
} from "@/types/credit.interfaces";
import type { User } from "@/types/user.interfaces";

// 관리자 화면은 번역하지 않는다(AGENTS.md 다국어).
const TYPE_LABELS: Record<CreditTransactionTitleKey, string> = {
  opening: "기존 잔액",
  signup: "가입 지급",
  generate: "생성 차감",
  edit: "편집 차감",
  generateRefund: "생성 환불",
  editRefund: "편집 환불",
  attendance: "출석 보상",
  admin: "관리자 조정",
  withdrawal: "탈퇴 소멸",
};

const REFUND_LABELS: Record<CreditRefundReasonKey, string> = {
  canceled: "취소",
  failed: "실패",
  expired: "만료",
};

const ISSUE_LABELS: Record<CreditLedgerIssue, string> = {
  SUM_MISMATCH: "원장 합계가 잔액과 다름",
  LAST_BALANCE_MISMATCH: "마지막 행 잔액이 현재 잔액과 다름",
  BROKEN_CHAIN: "이전 행과 이어지지 않는 행이 있음",
  ROWS_WITHOUT_START: "시작 표시 없이 원장 행이 있음",
  STARTED_WITHOUT_ROWS: "시작 표시가 있는데 원장 행이 없음",
  NEGATIVE_BALANCE: "잔액이 음수",
};

const PAGE_SIZE = 10;

const signed = (value: number) =>
  value > 0 ? `+${value.toLocaleString()}` : value.toLocaleString();

/** 대사 결과 한 줄. 원장을 시작하지 않은 계정은 어긋남이 아니라 따로 알린다. */
function LedgerStatus({ ledger }: { ledger: CreditLedgerCheck }) {
  if (ledger.issues.length > 0) {
    return (
      <div
        role="alert"
        className="flex gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
      >
        <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">
            원장 대사 어긋남:{" "}
            {ledger.issues.map((issue) => ISSUE_LABELS[issue]).join(", ")}
          </p>
          <p className="tabular-nums">
            잔액 {ledger.credits.toLocaleString()} · 원장 합계{" "}
            {ledger.ledgerSum.toLocaleString()} · 마지막 행{" "}
            {ledger.lastBalanceAfter?.toLocaleString() ?? "없음"} · 끊긴 연결{" "}
            {ledger.brokenLinks}
          </p>
        </div>
      </div>
    );
  }
  if (!ledger.started) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <CircleDashed aria-hidden className="size-4 shrink-0" />
        원장 시작 전: 크레딧이 아직 바뀐 적이 없어 잔액{" "}
        {ledger.credits.toLocaleString()}이 그대로 기존 잔액입니다.
      </p>
    );
  }
  return (
    <p className="flex items-center gap-2 text-sm text-success">
      <CheckCircle2 aria-hidden className="size-4 shrink-0" />
      원장 대사 일치: 원장 {ledger.rowCount.toLocaleString()}줄의 합계와 마지막
      행 잔액이 현재 잔액 {ledger.credits.toLocaleString()}과 같습니다.
    </p>
  );
}

/**
 * 목표 잔액과 메모를 받아 저장한다. 서버가 저장할 때의 잔액과의 차액을 원장에 남기므로,
 * 여기 보이는 차액은 예상치다(그사이 생성·환불이 끼면 실제 차액이 다르다).
 * 잔액이 바뀌어도 다시 그리지 않는다. 내역을 다시 받을 때(첫 응답, 페이지 넘김) 입력이 지워지지 않게,
 * 손대지 않은 목표 잔액만 최신 잔액을 따르고 손댄 입력은 둔다(adjustTargetValue). 저장에 성공하면 비운다.
 */
function AdjustForm({
  userId,
  currentCredits,
}: {
  userId: number;
  currentCredits: number;
}) {
  // null: 관리자가 아직 손대지 않았다(최신 잔액을 보인다).
  const [target, setTarget] = useState<string | null>(null);
  const [memo, setMemo] = useState("");
  const mutation = useUpdateUserCreditMutation();

  const targetValue = adjustTargetValue(target, currentCredits);
  const preview = adjustFormPreview(targetValue, currentCredits);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (preview.target === null) {
      toast.error(
        `크레딧은 0 이상 ${ADMIN_CREDIT_MAX.toLocaleString()} 이하의 정수로 입력해주세요.`,
      );
      return;
    }
    mutation.mutate(
      {
        userId,
        credits: preview.target,
        memo: memo.trim() || undefined,
        // 관리자가 이 잔액을 보고 목표를 정했다. 그사이 바뀌었으면 서버가 409로 거절하고,
        // 내역을 다시 받아 새 잔액으로 차액 안내가 바뀐다(입력은 남는다).
        expectedCredits: currentCredits,
      },
      {
        onSuccess: ({ transaction, credits }) => {
          toast.success(
            transaction
              ? `크레딧을 조정했습니다 (${signed(transaction.amount)}, 잔액 ${credits.toLocaleString()}).`
              : "지금 잔액과 같아 바꾸지 않았습니다.",
          );
          // 입력을 비운다. 목표 잔액은 다시 받은 새 잔액을 따른다.
          setTarget(null);
          setMemo("");
        },
        onError: (error) => toast.error(error.message),
      },
    );
  };

  return (
    // 브라우저 기본 검증이 제출을 먼저 막으면 위의 안내가 뜨지 않으므로 끈다.
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid gap-3 rounded-lg border border-border p-3 sm:grid-cols-[10rem_1fr_auto] sm:items-end"
    >
      <div className="space-y-1.5">
        <Label htmlFor="admin-credit-target">목표 잔액</Label>
        <Input
          id="admin-credit-target"
          type="number"
          inputMode="numeric"
          min={0}
          max={ADMIN_CREDIT_MAX}
          value={targetValue}
          onChange={(e) => setTarget(e.target.value)}
          // 저장 중에는 고치지 못하게 한다. 그사이 고친 값을 앞 저장의 성공 처리(입력 비우기)가 지운다.
          // disabled는 포커스를 잃게 하므로 readOnly로 둔다.
          readOnly={mutation.isPending}
          aria-describedby="admin-credit-delta"
          className="tabular-nums"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="admin-credit-memo">메모 (선택)</Label>
        <Input
          id="admin-credit-memo"
          value={memo}
          onChange={(e) => setMemo(e.target.value)}
          readOnly={mutation.isPending}
          maxLength={ADMIN_CREDIT_MEMO_MAX}
          placeholder="조정 사유. 관리자만 보고, 개인정보는 적지 않습니다."
        />
      </div>
      <LoadingButton type="submit" loading={mutation.isPending}>
        저장
      </LoadingButton>
      <p
        id="admin-credit-delta"
        className="text-xs text-muted-foreground tabular-nums sm:col-span-3"
      >
        현재 {currentCredits.toLocaleString()} →{" "}
        {preview.target?.toLocaleString() ?? "?"} (
        <span
          className={cn(
            preview.delta !== null && preview.delta > 0 && "text-success",
            preview.delta !== null && preview.delta < 0 && "text-destructive",
          )}
        >
          {preview.delta === null ? "—" : signed(preview.delta)}
        </span>
        ). 저장할 때의 잔액에서 차액을 계산해 원장에 남깁니다.
      </p>
    </form>
  );
}

function UserCreditPanel({ user }: { user: User }) {
  const [page, setPage] = useState(1);
  const { data, isLoading, isError, refetch, isFetching } =
    useAdminCreditTransactionsQuery(user.id, page, PAGE_SIZE);
  // 조정 뒤 다시 받은 내역의 잔액이 가장 새 값이다. 목록 행은 정렬이 바뀌어 다른 페이지로 갈 수 있다.
  const currentCredits = data?.ledger.credits ?? user.credits;

  const columns = useMemo<ColumnDef<AdminCreditTransaction>[]>(
    () => [
      {
        accessorKey: "createdAt",
        header: "일시",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="whitespace-nowrap tabular-nums text-muted-foreground">
            {new Date(row.original.createdAt).toLocaleString("ko-KR")}
          </span>
        ),
      },
      {
        accessorKey: "type",
        header: "종류",
        enableSorting: false,
        cell: ({ row }) => {
          const reason = creditRefundReasonKey(row.original);
          return (
            <span className="whitespace-nowrap">
              {TYPE_LABELS[creditTransactionTitleKey(row.original)]}
              {reason && (
                <span className="text-muted-foreground">
                  {" "}
                  · {REFUND_LABELS[reason]}
                </span>
              )}
            </span>
          );
        },
      },
      {
        accessorKey: "amount",
        header: "변동",
        enableSorting: false,
        cell: ({ row }) => {
          // 기존 잔액은 지급이 아니라 그때 잔액이라 부호와 지급 색을 붙이지 않는다(프로필과 같은 규칙).
          const style = creditAmountStyle(row.original);
          return (
            <span
              className={cn("tabular-nums", style.positive && "text-success")}
            >
              {style.signed
                ? signed(row.original.amount)
                : row.original.amount.toLocaleString()}
            </span>
          );
        },
      },
      {
        accessorKey: "balanceAfter",
        header: "잔액",
        enableSorting: false,
        cell: ({ row }) => (
          <span className="tabular-nums">
            {row.original.balanceAfter.toLocaleString()}
          </span>
        ),
      },
      {
        id: "ref",
        header: "관련",
        cell: ({ row }) => {
          const item = row.original;
          const text = item.job
            ? `작업 #${item.job.id}`
            : item.attendanceDateKey
              ? `출석 ${item.attendanceDateKey}`
              : item.admin
                ? `관리자 ${item.admin.nickname}`
                : "—";
          return (
            <span className="whitespace-nowrap text-muted-foreground">
              {text}
            </span>
          );
        },
      },
      {
        accessorKey: "memo",
        header: "메모",
        enableSorting: false,
        cell: ({ row }) => (
          <span
            className="block max-w-48 truncate"
            title={row.original.memo ?? undefined}
          >
            {row.original.memo ?? ""}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <DialogHeader>
        <DialogTitle>크레딧 관리 · {user.nickname}</DialogTitle>
        <DialogDescription>
          사용자 ID {user.id} · 현재 잔액{" "}
          <span className="font-medium text-foreground tabular-nums">
            {currentCredits.toLocaleString()}
          </span>
        </DialogDescription>
      </DialogHeader>
      {/* 머리말 아래만 스크롤한다. 내역이 길어도 창이 화면을 넘지 않고 제목은 그대로 보인다.
          포커스 링이 잘리지 않게 좌우 여백을 조금 둔다. */}
      <div className="-mx-1 max-h-[70dvh] space-y-4 overflow-y-auto px-1 pb-1">
        {user.deletedAt ? (
          <p className="text-sm text-muted-foreground">
            탈퇴한 계정이라 크레딧을 바꿀 수 없습니다. 내역만 볼 수 있습니다.
          </p>
        ) : (
          // 잔액이 바뀌어도 다시 그리지 않는다(입력 유지). 사용자가 바뀌면 패널째 새로 그린다.
          <AdjustForm userId={user.id} currentCredits={currentCredits} />
        )}
        {isError && !data ? (
          <ErrorState
            message="크레딧 내역을 불러오지 못했습니다."
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        ) : (
          <div className="space-y-3">
            {data && <LedgerStatus ledger={data.ledger} />}
            <DataTable
              columns={columns}
              data={data?.transactions ?? []}
              isLoading={isLoading}
              loadingRows={3}
            />
            <AdminTableFooter
              summary={`총 ${(data?.totalCount ?? 0).toLocaleString()}건`}
              page={page}
              totalPages={Math.max(
                1,
                Math.ceil((data?.totalCount ?? 0) / PAGE_SIZE),
              )}
              onPageChange={setPage}
            />
          </div>
        )}
      </div>
    </>
  );
}

/**
 * 사용자 한 명의 크레딧 관리 창: 조정(목표 잔액 + 메모), 원장 대사 결과, 내역.
 * 탈퇴한 계정은 서버가 조정을 거절하므로 내역만 보여 준다.
 */
export function UserCreditDialog({
  user,
  onOpenChange,
}: {
  user: User | null;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={user !== null} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        {/* 사용자마다 새로 그려 페이지·입력값이 이전 사용자에서 이어지지 않는다. */}
        {user && <UserCreditPanel key={user.id} user={user} />}
      </DialogContent>
    </Dialog>
  );
}
