"use client";

import { useState } from "react";
import { Check, Loader2, Pencil, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { User } from "@/types/user.interfaces";
import { INLINE_NUMBER_INPUT_CLASS } from "@/components/admin/AdminSection";
import { cn } from "@/lib/utils";

// 읽기·편집 두 상태가 같은 크기(w-44 × h-8) 상자를 차지한다.
// 상자 크기가 같아야 편집을 열고 닫을 때 행 높이와 표의 열 너비가 그대로다.
const CELL_CLASS = "flex h-8 w-44 items-center gap-1";

export function CreditCell({
  user,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  isPending,
}: {
  user: User;
  isEditing: boolean;
  onEdit: () => void;
  onSave: (credits: number) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  if (isEditing) {
    return (
      <CreditEditor
        initialCredits={user.credits}
        onSave={onSave}
        onCancel={onCancel}
        isPending={isPending}
      />
    );
  }

  return (
    <div className={CELL_CLASS}>
      <span className="w-20 truncate tabular-nums">
        {user.credits.toLocaleString()}
      </span>
      {/* 탈퇴한 계정은 서버가 크레딧 수정을 거절한다 */}
      {!user.deletedAt && (
        <Button
          size="icon-sm"
          variant="ghost"
          aria-label={`${user.nickname} 크레딧 수정`}
          className="text-muted-foreground"
          onClick={onEdit}
        >
          <Pencil />
        </Button>
      )}
    </div>
  );
}

/** 편집을 열 때마다 새로 그려서 입력값이 늘 현재 크레딧에서 시작한다. */
function CreditEditor({
  initialCredits,
  onSave,
  onCancel,
  isPending,
}: {
  initialCredits: number;
  onSave: (credits: number) => void;
  onCancel: () => void;
  isPending: boolean;
}) {
  const [creditValue, setCreditValue] = useState(initialCredits.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const credits = parseInt(creditValue);
    if (isNaN(credits) || credits < 0) {
      toast.error("유효한 크레딧 값을 입력해주세요.");
      return;
    }
    onSave(credits);
  };

  return (
    // 브라우저 기본 검증(min="0")이 제출을 먼저 막으면 아래 토스트가 뜨지 않으므로 끈다.
    <form className={CELL_CLASS} onSubmit={handleSubmit} noValidate>
      <Input
        type="number"
        value={creditValue}
        onChange={(e) => setCreditValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onCancel();
        }}
        aria-label="크레딧"
        className={cn(INLINE_NUMBER_INPUT_CLASS, "w-[93px] shrink-0")}
        min="0"
        autoFocus
      />
      <Button
        type="submit"
        size="icon-sm"
        aria-label="저장"
        disabled={isPending}
      >
        {isPending ? <Loader2 className="animate-spin" /> : <Check />}
      </Button>
      <Button
        type="button"
        size="icon-sm"
        variant="ghost"
        aria-label="취소"
        className="text-muted-foreground"
        onClick={onCancel}
      >
        <X />
      </Button>
    </form>
  );
}
