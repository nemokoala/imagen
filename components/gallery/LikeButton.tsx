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
    <Button
      onClick={handleLikeToggle}
      disabled={likeMutation.isPending || !isAuthenticated}
      variant="outline"
      className={`flex items-center gap-2 ${
        liked
          ? // outline 변형이 다크에서 배경·링을 `dark:`로 다시 정하므로 같은 접두사로 덮는다(색 값은 토큰 그대로).
            "bg-like/10 text-like ring-like/30 hover:bg-like/15 hover:text-like dark:bg-like/15 dark:ring-like/30"
          : ""
      }`}
    >
      <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
      <span>{likeCount}</span>
    </Button>
  );
};
