"use client";

import { Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { User } from "@/types/user.interfaces";

/**
 * 유저 목록의 크레딧 칸. 잔액과 "크레딧 관리" 버튼을 둔다.
 * 조정에는 메모를 함께 받고 내역·대사 결과도 봐야 해서, 표 안에서 바로 고치지 않고 창(UserCreditDialog)을 연다.
 * 탈퇴한 계정도 내역을 볼 수 있게 버튼을 남긴다(창에서 조정만 막는다).
 */
export function CreditCell({
  user,
  onManage,
}: {
  user: User;
  onManage: () => void;
}) {
  return (
    <div className="flex h-8 w-44 items-center gap-1">
      <span className="w-20 truncate tabular-nums">
        {user.credits.toLocaleString()}
      </span>
      <Button
        size="icon-sm"
        variant="muted"
        aria-label={`${user.nickname} 크레딧 관리`}
        onClick={onManage}
      >
        <Wallet />
      </Button>
    </div>
  );
}
