"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { User } from "@/types/user.interfaces";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LoadingButton } from "@/components/ui/loading-button";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useWithdrawMutation } from "@/queries/auth/mutations";
import { useUserStore } from "@/stores/userStore";
import { TRACKED_JOB_STORAGE_KEY } from "@/constants/image.constants";
import { WITHDRAWN_DISPLAY_NAME } from "@/constants/user.constants";

interface WithdrawDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WithdrawDialog({
  user,
  open,
  onOpenChange,
}: WithdrawDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background">
        <DialogHeader>
          <DialogTitle>회원 탈퇴</DialogTitle>
          <DialogDescription>
            탈퇴하면 되돌릴 수 없습니다. 아래 내용을 확인해주세요.
          </DialogDescription>
        </DialogHeader>
        {/* 닫으면 DialogContent가 내려가므로 입력값이 다음에 열 때 비어 있다 */}
        <WithdrawForm user={user} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function WithdrawForm({
  user,
  onCancel,
}: {
  user: User;
  onCancel: () => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const logout = useUserStore((state) => state.logout);
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 카카오 계정은 비밀번호가 없어 확인란만 받는다. 서버도 비밀번호가 있는 계정만 확인한다.
  const needsPassword = user.provider === "local";

  const { mutate: withdraw, isPending } = useWithdrawMutation(
    () => {
      logout();
      // 이 탭에서 따라가던 생성 요청이 남아 있으면 다음에 로그인한 사람의 생성 페이지가 그 번호를 찾는다.
      try {
        sessionStorage.removeItem(TRACKED_JOB_STORAGE_KEY);
      } catch {
        // 저장소를 쓸 수 없는 브라우저면 지울 것도 없다.
      }
      // 이전 사용자의 캐시가 남지 않게 비운다. 새로고침하면 안내 토스트가 사라지므로 라우터로 옮긴다.
      queryClient.clear();
      toast.success("탈퇴가 완료되었습니다. 그동안 이용해주셔서 감사합니다.");
      router.replace("/");
    },
    (withdrawError) => setError(withdrawError.message),
  );

  const canSubmit =
    confirmed && (!needsPassword || password.length > 0) && !isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError(null);
    withdraw(needsPassword ? password : null);
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <ul className="list-disc space-y-2 pl-5 text-sm text-muted-foreground">
        <li>
          이메일·닉네임·프로필 사진 같은 계정 정보와 남은 크레딧{" "}
          <span className="font-semibold text-foreground">
            {user.credits.toLocaleString()}
          </span>
          이 바로 삭제됩니다.
        </li>
        <li>
          생성한 이미지와 남긴 댓글은 갤러리에{" "}
          <span className="font-semibold text-foreground">
            {WITHDRAWN_DISPLAY_NAME}
          </span>
          로 남고, 탈퇴한 뒤에는 지울 수 없습니다. 지우고 싶은 것은 탈퇴 전에
          직접 삭제해주세요.
        </li>
        <li>
          대기 중인 생성 요청은 취소되며 크레딧은 돌려받지 않습니다. 생성 중인
          이미지가 있으면 끝난 뒤에 탈퇴할 수 있습니다.
        </li>
        <li>
          같은 이메일이나 카카오 계정으로 다시 가입하면 새 계정으로 시작합니다.
        </li>
      </ul>

      {needsPassword && (
        <div className="grid gap-2">
          <Label htmlFor="withdraw-password">비밀번호</Label>
          <Input
            id="withdraw-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="본인 확인을 위해 비밀번호를 입력하세요"
          />
        </div>
      )}

      <div className="flex items-center gap-2">
        <Checkbox
          id="withdraw-confirm"
          checked={confirmed}
          onCheckedChange={(checked) => setConfirmed(checked === true)}
        />
        <Label htmlFor="withdraw-confirm" className="font-normal">
          위 내용을 확인했으며 탈퇴합니다.
        </Label>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          취소
        </Button>
        <LoadingButton
          type="submit"
          variant="destructive"
          disabled={!canSubmit}
          loading={isPending}
        >
          탈퇴하기
        </LoadingButton>
      </div>
    </form>
  );
}
