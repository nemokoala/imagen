import { Card } from "@/components/ui/card";
import { LoadingButton } from "@/components/ui/loading-button";

export function ErrorState({
  message,
  onRetry,
  isRetrying,
}: {
  message: string;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  return (
    <Card className="items-center gap-3 border-destructive/30 bg-destructive/5 p-6 text-center">
      <p role="alert" className="text-sm font-medium text-destructive">
        {message}
      </p>
      <LoadingButton
        size="sm"
        variant="outline"
        loading={isRetrying}
        onClick={onRetry}
      >
        다시 시도
      </LoadingButton>
    </Card>
  );
}
