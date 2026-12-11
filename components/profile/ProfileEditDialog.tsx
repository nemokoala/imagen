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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileInput } from "@/components/ui/file-input";
import { PlainButton } from "@/components/ui/plain-button";
import { ProfileAvatar } from "../auth/ProfileAvatar";
import { WithdrawDialog } from "./WithdrawDialog";
import { useUpdateProfile } from "@/queries/auth/mutations";
import { nicknameChangeError } from "@/lib/user/nickname";
import { Camera, Loader2 } from "lucide-react";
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
  // Add fallback for user which might be null/undefined initially in parent
  const [nickname, setNickname] = useState(user?.nickname || "");
  const [previewImage, setPreviewImage] = useState<string | null>(
    user?.profileImageUrl || null,
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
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
    }
  }, [open, user]);

  const handleImageFiles = ([file]: File[]) => {
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("이미지 크기는 5MB 이하여야 합니다.");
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
      toast.error("닉네임을 입력해주세요.");
      return;
    }
    // 서버와 같은 규칙. 바꾸지 않은 닉네임은 보지 않아 규칙 밖 기존 닉네임으로도 사진은 바꿀 수 있다.
    const lengthError = nicknameChangeError(nickname, user?.nickname);
    if (lengthError) {
      toast.error(lengthError);
      return;
    }

    const formData = new FormData();
    formData.append("nickname", nickname);
    if (imageFile) {
      formData.append("image", imageFile);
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
        <DialogContent className="bg-background">
          <DialogHeader>
            <DialogTitle>프로필 수정</DialogTitle>
            <DialogDescription>
              프로필 정보를 수정합니다. 변경사항을 저장하려면 저장 버튼을
              눌러주세요.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="grid gap-6 py-4">
            <div className="flex flex-col items-center gap-4">
              <PlainButton
                aria-label="프로필 이미지 변경"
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
                className="cursor-pointer text-center text-sm text-muted-foreground"
              >
                클릭하여 이미지 변경
              </Label>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="nickname">닉네임</Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임을 입력하세요"
              />
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={openWithdraw}
                className="text-muted-foreground hover:text-destructive"
              >
                회원 탈퇴
              </Button>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                >
                  취소
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  저장
                </Button>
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
