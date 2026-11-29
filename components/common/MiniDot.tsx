import { cn } from "@/lib/utils";

/** 상태 점의 색은 의미 토큰으로만 고른다. 임의 색 문자열은 받지 않는다. */
const TONE_CLASS = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground",
} as const;

export type MiniDotTone = keyof typeof TONE_CLASS;

export const MiniDot = ({
  size = 8,
  tone = "success",
}: {
  size?: number;
  tone?: MiniDotTone;
}) => {
  return (
    <div
      className={cn("rounded-full animate-pulse", TONE_CLASS[tone])}
      style={{ width: `${size}px`, height: `${size}px` }}
    />
  );
};
