import { cn } from "@/lib/utils";

// 비율(1:1·16:9·9:16) 모양을 그리는 작은 아이콘. 글자색(currentColor)으로 테두리를 그려
// 선택·비선택 글자색을 그대로 따라간다.

const SHAPE = {
  default: {
    "16:9": "h-2.5 w-4",
    "9:16": "h-4 w-2.5",
    square: "size-3.5",
    radius: "rounded-[3px]",
  },
  sm: {
    "16:9": "h-2 w-3.5",
    "9:16": "h-3.5 w-2",
    square: "size-3",
    radius: "rounded-[2px]",
  },
} as const;

export function RatioShape({
  ratio,
  size = "default",
  className,
}: {
  ratio: string;
  size?: keyof typeof SHAPE;
  className?: string;
}) {
  const shape = SHAPE[size];
  return (
    <span
      aria-hidden
      className={cn(
        "border-[1.5px] border-current",
        shape.radius,
        ratio === "16:9"
          ? shape["16:9"]
          : ratio === "9:16"
            ? shape["9:16"]
            : shape.square,
        className,
      )}
    />
  );
}
