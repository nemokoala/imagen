"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { useFormatter, useTranslations } from "next-intl";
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

const emphasize = (chunks: React.ReactNode) => (
  <span className="font-semibold text-foreground">{chunks}</span>
);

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
  const t = useTranslations("profile.withdraw");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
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
  const t = useTranslations("profile.withdraw");
  const format = useFormatter();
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
      toast.success(t("success"));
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
          {t.rich("noticeAccount", {
            credits: format.number(user.credits),
            strong: emphasize,
          })}
        </li>
        <li>
          {/* 탈퇴한 사용자 표시 이름은 DB에 저장되는 값이라 언어와 상관없이 그대로 보인다. */}
          {t.rich("noticeContent", {
            name: WITHDRAWN_DISPLAY_NAME,
            strong: emphasize,
          })}
        </li>
        <li>{t("noticeJobs")}</li>
        <li>{t("noticeRejoin")}</li>
      </ul>

      {needsPassword && (
        <div className="grid gap-2">
          <Label htmlFor="withdraw-password">{t("password")}</Label>
          <Input
            id="withdraw-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t("passwordPlaceholder")}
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
          {t("confirm")}
        </Label>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <LoadingButton
          type="submit"
          variant="destructive"
          disabled={!canSubmit}
          loading={isPending}
        >
          {t("submit")}
        </LoadingButton>
      </div>
    </form>
  );
}
