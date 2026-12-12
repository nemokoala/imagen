import type { ComponentProps } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LoadingButtonProps = Omit<ComponentProps<typeof Button>, "asChild"> & {
  loading: boolean;
};

export function LoadingButton({
  loading,
  children,
  disabled,
  type = "button",
  ...props
}: LoadingButtonProps) {
  return (
    <Button
      {...props}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading}
    >
      {/* 문구를 DOM에 유지해 로딩 중에도 버튼 너비와 접근 가능한 이름이 바뀌지 않는다. */}
      <span className="relative inline-flex items-center justify-center">
        <span
          className={cn(
            "inline-flex items-center gap-2",
            loading && "opacity-0",
          )}
        >
          {children}
        </span>
        {loading && (
          <Loader2
            aria-hidden
            className="absolute size-4 motion-safe:animate-spin"
          />
        )}
      </span>
    </Button>
  );
}
