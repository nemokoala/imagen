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
      variant={liked ? "reaction" : "outline"}
      aria-pressed={liked}
    >
      <Heart className={`h-5 w-5 ${liked ? "fill-current" : ""}`} />
      <span>{likeCount}</span>
    </Button>
  );
};
