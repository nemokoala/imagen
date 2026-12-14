"use client";

import { useState, useRef, useEffect } from "react";
import { User } from "@/types/user.interfaces";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { LoadingButton } from "@/components/ui/loading-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { FileInput } from "@/components/ui/file-input";
import { PlainButton } from "@/components/ui/plain-button";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { WithdrawDialog } from "./WithdrawDialog";
import { LegalLinks } from "@/components/legal/LegalLinks";
import { useUpdateProfile } from "@/queries/auth/mutations";
import { nicknameChangeError } from "@/lib/user/nickname";
import { canReceiveNoticeEmail } from "@/lib/user/email";
import {
  NICKNAME_MAX_LENGTH,
  NICKNAME_MIN_LENGTH,
} from "@/constants/user.constants";
import { useTranslations } from "next-intl";
import { Camera } from "lucide-react";
import { toast } from "sonner";

interface ProfileEditDialogProps {
  user: User;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditDialog({
  user,
  open,
  onOpenChange,
}: ProfileEditDialogProps) {
  const t = useTranslations("profile.edit");
  // Add fallback for user which might be null/undefined initially in parent
  const [nickname, setNickname] = useState(user?.nickname || "");
  const [previewImage, setPreviewImage] = useState<string | null>(
    user?.profileImageUrl || null,
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [emailNotice, setEmailNotice] = useState(
    Boolean(user?.emailNoticeAgreedAt),
  );
  // 카카오가 이메일을 주지 않은 계정은 받을 주소가 없어 수신 설정을 보이지 않는다.
  const canReceiveEmail = user ? canReceiveNoticeEmail(user.email) : false;
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: updateProfile, isPending } = useUpdateProfile(
    () => {
      onOpenChange(false);
      // Optional: Success feedback
    },
    (error) => {
      toast.error(error.message);
    },
  );

  useEffect(() => {
    if (open && user) {
      setNickname(user.nickname);
      setPreviewImage(user.profileImageUrl);
      setImageFile(null);
      setEmailNotice(Boolean(user.emailNoticeAgreedAt));
    }
  }, [open, user]);

  const handleImageFiles = ([file]: File[]) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t("imageTooLarge"));
        return;
      }
      setImageFile(file);
      const objectUrl = URL.createObjectURL(file);
      setPreviewImage(objectUrl);

      // Clean up object URL on component unmount or next change is handled by React's state update but manual revoke is good practice if we were doing it a lot
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      toast.error(t("nicknameRequired"));
      return;
    }
    // 서버와 같은 규칙. 바꾸지 않은 닉네임은 보지 않아 규칙 밖 기존 닉네임으로도 사진은 바꿀 수 있다.
    // 판단은 공용 함수에 맡기고, 문구는 화면 언어에 맞춰 메시지 파일에서 가져온다.
    if (nicknameChangeError(nickname, user?.nickname)) {
      toast.error(
        t("nicknameLength", {
          min: NICKNAME_MIN_LENGTH,
          max: NICKNAME_MAX_LENGTH,
        }),
      );
      return;
    }

    const formData = new FormData();
    formData.append("nickname", nickname);
    if (imageFile) {
      formData.append("image", imageFile);
    }
    if (canReceiveEmail) {
      formData.append("emailNotice", String(emailNotice));
    }
    updateProfile(formData);
  };

  // 다이얼로그 두 개를 겹쳐 띄우지 않고 프로필 수정을 닫은 뒤 탈퇴 확인을 연다.
  const openWithdraw = () => {
    onOpenChange(false);
    setIsWithdrawOpen(true);
  };

  if (!user) return null;

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-6 py-4">
            <div className="flex flex-col items-center gap-4">
              <PlainButton
                aria-label={t("changeImageLabel")}
                className="group relative overflow-hidden rounded-full"
                onClick={() => fileInputRef.current?.click()}
              >
                <ProfileAvatar
                  profileImageUrl={previewImage || ""}
                  nickname={user.nickname}
                  size="large"
                />
                {/* 키보드로 포커스했을 때도 카메라 표시가 보이게 한다 */}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </PlainButton>
              <FileInput
                id="profile-image"
                ref={fileInputRef}
                accept="image/*"
                onFilesSelected={handleImageFiles}
              />
              {/* label을 input에 연결해 두면 눌렀을 때 브라우저가 파일 선택 창을 연다 */}
              <Label
                htmlFor="profile-image"
                variant="caption"
                className="cursor-pointer text-center"
              >
                {t("changeImageHint")}
              </Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="nickname">{t("nickname")}</Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder={t("nicknamePlaceholder")}
              />
            </div>
            {canReceiveEmail && (
              <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
                <div className="space-y-1">
                  <Label htmlFor="email-notice">{t("emailNotice")}</Label>
                  <p
                    id="email-notice-hint"
                    className="text-xs leading-relaxed text-muted-foreground"
                  >
                    {t("emailNoticeHint")}
                  </p>
                </div>
                <Switch
                  id="email-notice"
                  checked={emailNotice}
                  onCheckedChange={setEmailNotice}
                  aria-describedby="email-notice-hint"
                />
              </div>
            )}
            <LegalLinks className="justify-center" />
            <div className="flex items-center justify-between gap-2 mt-2">
              <Button
                type="button"
                variant="danger-ghost"
                size="sm"
                onClick={openWithdraw}
              >
                {t("withdraw")}
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  {t("cancel")}
                </Button>
                <LoadingButton type="submit" loading={isPending}>
                  {t("save")}
                </LoadingButton>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      <WithdrawDialog
        user={user}
        open={isWithdrawOpen}
        onOpenChange={setIsWithdrawOpen}
      />
    </>
  );
}
