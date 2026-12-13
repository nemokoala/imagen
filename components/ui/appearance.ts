import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

// 크기·모서리·글자·주요 색은 styles/nemo.css의 --comp-* 값을 쓴다.
// 이 파일에는 ImageGen의 상태 표현(포커스, 비활성, 변형별 hover)만 둔다.
export const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-(--comp-control-radius) font-(--comp-button-font-weight) transition-all disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-(--comp-button-icon-size) shrink-0 [&_svg]:shrink-0",
    "outline-none focus-visible:ring-(length:--comp-focus-ring-width) focus-visible:ring-(--comp-focus-ring-color) focus-visible:ring-offset-[length:var(--comp-focus-ring-offset)] focus-visible:ring-offset-(--comp-focus-ring-offset-color)",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-(--comp-button-primary-bg) text-(--comp-button-primary-fg) shadow-(--comp-button-primary-shadow) hover:bg-(--comp-button-primary-bg-hover)",
        soft: "bg-primary-soft text-primary-soft-foreground hover:bg-primary-soft/70",
        destructive:
          "bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "bg-(--comp-button-outline-bg) text-(--comp-button-outline-fg) shadow-(--comp-button-outline-shadow) ring-1 ring-inset ring-(--comp-button-outline-border) hover:bg-(--comp-button-outline-bg-hover) hover:text-(--comp-button-outline-fg-hover) dark:bg-(--comp-button-outline-bg) dark:ring-(--comp-button-outline-border) dark:hover:bg-(--comp-button-outline-bg-hover)",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost:
          "text-(--comp-button-ghost-fg) hover:bg-(--comp-button-ghost-bg-hover) hover:text-(--comp-button-ghost-fg-hover) dark:hover:bg-(--comp-button-ghost-bg-hover)",
        link: "text-primary underline-offset-4 hover:underline",
        // 사진·검은 스크림 위에 얹는 버튼(카드 좋아요·공유, 전체화면 닫기).
        // 색은 --sys-color-on-media(라이트·다크 모두 흰색)에서 온다.
        overlay:
          "text-(--comp-button-overlay-fg) hover:bg-(--comp-button-overlay-bg-hover) hover:text-(--comp-button-overlay-fg-hover)",
      },
      size: {
        default:
          "h-(--comp-control-h-md) px-(--comp-button-px-md) py-(--comp-button-py) text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md) has-[>svg]:px-(--comp-button-icon-px-md)",
        sm: "h-(--comp-control-h-sm) gap-1.5 px-(--comp-button-px-sm) text-(length:--comp-button-font-size-sm) leading-(--comp-button-leading-sm) has-[>svg]:px-(--comp-button-icon-px-sm)",
        lg: "h-(--comp-control-h-lg) px-(--comp-button-px-lg) text-(length:--comp-button-font-size-lg) leading-(--comp-button-leading-lg) has-[>svg]:px-(--comp-button-icon-px-lg)",
        icon: "size-(--comp-button-square-md) text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md)",
        // 표 셀처럼 h-8 입력칸과 나란히 놓이는 아이콘 버튼
        "icon-sm":
          "size-(--comp-button-square-sm) text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md)",
        "icon-lg":
          "size-(--comp-button-square-lg) text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md)",
        // 카드 하단처럼 촘촘한 줄에 들어가는 작은 버튼
        xs: "h-(--comp-control-h-xs) gap-1 rounded-(--comp-control-radius-xs) px-(--comp-button-px-xs) text-(length:--comp-button-font-size-xs) leading-(--comp-button-leading-xs) has-[>svg]:px-(--comp-button-icon-px-xs) [&_svg:not([class*='size-'])]:size-(--comp-button-icon-size-xs)",
        "icon-xs":
          "size-(--comp-button-square-xs) rounded-(--comp-control-radius-xs) text-(length:--comp-button-font-size-md) leading-(--comp-button-leading-md) [&_svg:not([class*='size-'])]:size-(--comp-button-icon-size-xs)",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

// ImageGen은 호출부의 bg-*·hover:border-*가 포커스 중에도 유지되고, 다크 배경은 dark: 접두사로
// 호출부의 bg-*보다 우선했다. 같은 우선순위를 위해 다크 값도 dark: 유틸리티로 다시 지정한다.
const field = cn(
  "w-full min-w-0 border border-(--comp-field-border) bg-(--comp-field-bg) dark:bg-(--comp-field-bg) text-(length:--comp-field-font-size) leading-(--comp-field-leading) shadow-(--comp-field-shadow) transition-[color,box-shadow] outline-none",
  "placeholder:text-(--comp-field-placeholder) selection:bg-primary selection:text-primary-foreground",
  "focus-visible:border-(--comp-field-border-focus) focus-visible:ring-(length:--comp-field-focus-ring-width) focus-visible:ring-(--comp-field-focus-ring-color)",
  "aria-invalid:border-destructive aria-invalid:ring-(--comp-field-invalid-ring-color)",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

export const fieldClassName = cn(
  field,
  "h-(--comp-field-h) rounded-(--comp-field-radius) px-(--comp-field-px) py-1",
  "file:text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none",
);

export const appearance = {
  buttonVariants,
  input: fieldClassName,
  textarea: cn(
    field,
    "flex field-sizing-content min-h-(--comp-textarea-min-h) rounded-(--comp-textarea-radius) px-(--comp-field-px) py-(--comp-textarea-py) leading-(--comp-textarea-leading)",
  ),
  Card: "flex flex-col gap-(--comp-card-gap) rounded-(--comp-panel-radius) border border-(--comp-card-border) bg-(--comp-card-bg) py-(--comp-panel-padding) text-(--comp-card-fg) shadow-(--comp-card-shadow)",
  CardHeader:
    "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-(--comp-card-header-gap) px-(--comp-panel-padding) has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-(--comp-panel-padding)",
  CardTitle:
    "text-(length:--comp-card-title-font-size) leading-(--comp-card-title-leading) font-(--comp-card-title-weight) tracking-(--comp-card-title-tracking)",
  CardDescription: "text-muted-foreground text-sm",
  CardAction: "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
  CardContent: "px-(--comp-panel-padding)",
  CardFooter:
    "flex items-center px-(--comp-panel-padding) [.border-t]:pt-(--comp-panel-padding)",
};

// 앱에서는 선택한 테마만 포함하고 카탈로그에서는 같은 인터페이스로 전환한다.
export function useAppearance() {
  return appearance;
}
