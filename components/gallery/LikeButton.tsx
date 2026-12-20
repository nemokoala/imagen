import { useServerMessage } from "@/lib/i18n/apiErrorMessages";
import { useToggleLikeMutation } from "@/queries/image/mutations";
import { Button } from "../ui/button";
import { Heart } from "lucide-react";
import { useGetLikeStatusQuery } from "@/queries/image/queries";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { useUserStore } from "@/stores/userStore";

export const LikeButton = ({ imageId }: { imageId: number }) => {
  const t = useTranslations("gallery.like");
  const serverMessage = useServerMessage();
  const { isAuthenticated } = useUserStore();
  const { data: likeStatus } = useGetLikeStatusQuery(imageId);
  const likeMutation = useToggleLikeMutation(imageId);

  const likeCount = likeStatus?.likeCount ?? 0;
  const liked = likeStatus?.liked ?? false;

  // 좋아요 토글
  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      toast.error(t("loginRequired"));
      return;
    }
    if (!imageId) return;

    try {
      const response = await likeMutation.mutateAsync();
      if (response.success) {
        toast.success(serverMessage(response.message));
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : t("error");
      toast.error(message);
    }
  };

  return (
    // 댓글 머리 줄에 놓이는 반응 버튼이라 평소에는 테두리 없이 가볍게 두고, 누르면 반응색 알약으로 바뀐다.
    // 하트와 숫자만 있으면 스크린 리더가 숫자만 읽으므로 "좋아요"를 글자로 둔다. 눌림 상태는 aria-pressed로 알린다.
    <Button
      onClick={handleLikeToggle}
      disabled={likeMutation.isPending || !isAuthenticated}
      variant={liked ? "reaction" : "ghost"}
      size="sm"
      shape="round"
      aria-pressed={liked}
    >
      <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} />
      {t("label")}
      <span className="tabular-nums">{likeCount}</span>
    </Button>
  );
};
