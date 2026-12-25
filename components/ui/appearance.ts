import { cn } from "@/lib/utils";
import {
  badgeBordered,
  badgeStyles,
  buttonStyles,
  card,
  cardSections,
  dialog,
  field as commonField,
  fieldHeight,
  fieldSelection,
  fieldShape,
  fileButton,
  iconButtonText,
  tabs,
  tabsInline,
  tabsListStyles,
  textarea,
  dropdownMenu,
  tooltip,
} from "@/components/ui/appearance-base";

// 공통 스타일은 appearance-base.ts, 값은 styles/nemo.css의 --comp-*에 있다.
// 이 파일에는 ImageGen만의 상태 표현과 클래스 우선순위만 둔다.
export const buttonVariants = buttonStyles({
  base: "transition-all disabled:opacity-50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  variant: {
    reaction: "dark:bg-(--comp-button-reaction-fg)/15",
    destructive:
      "shadow-xs focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
    // 다크 값을 dark: 유틸리티로 다시 지정해 호출부의 bg-*·hover:bg-*보다 우선하게 한다.
    outline:
      "dark:bg-(--comp-button-outline-bg) dark:ring-(--comp-button-outline-border) dark:hover:bg-(--comp-button-outline-bg-hover)",
    secondary: "shadow-xs hover:bg-secondary/80",
    ghost: "dark:hover:bg-(--comp-button-ghost-bg-hover)",
  },
  size: {
    icon: iconButtonText,
    "icon-xs": iconButtonText,
    "icon-sm": iconButtonText,
    "icon-lg": iconButtonText,
  },
});

export const badgeVariants = badgeStyles({
  base: badgeBordered,
  variant: {
    default: "border-transparent",
    secondary: "border-transparent [a&]:hover:bg-(--sys-color-secondary)/90",
    destructive:
      "border-transparent focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
    outline:
      "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
    soft: "border-transparent",
    neutral: "border-transparent",
  },
});

// 호출부의 bg-*·hover:border-*가 포커스 중에도 유지되도록 hover 테두리와 포커스 배경은 두지 않는다.
// 다크 배경은 dark: 유틸리티로 다시 지정해 호출부의 bg-*보다 우선하게 한다.
const field = cn(
  commonField,
  "dark:bg-(--comp-field-bg) transition-[color,box-shadow]",
  fieldSelection,
);

export const fieldClassName = cn(
  field,
  fieldHeight,
  fieldShape,
  "py-1",
  fileButton,
  "file:text-sm disabled:pointer-events-none",
);

export const tabsListVariants = tabsListStyles({
  base: tabsInline,
  variant: { default: "h-10" },
});

export const appearance = {
  buttonVariants,
  badgeVariants,
  tabsListVariants,
  input: fieldClassName,
  textarea: cn(field, textarea, "flex field-sizing-content"),
  ...card,
  CardHeader: cn(card.CardHeader, cardSections.CardHeader),
  CardFooter: cn(card.CardFooter, cardSections.CardFooter),
  ...dialog,
  DialogOverlay: cn(dialog.DialogOverlay),
  // 호출부가 max-w-*만 바꿔도 폭이 바뀌도록 최대 폭을 화면 크기로 나누지 않는다.
  DialogContent: cn(dialog.DialogContent, "w-[calc(100%-2rem)] max-w-lg"),
  DialogClose: cn(
    dialog.DialogClose,
    "top-6 right-6 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden data-[state=open]:bg-accent data-[state=open]:text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
  ),
  ...dropdownMenu,
  // 이 테마의 destructive-hover는 투명도를 섞은 색이라 글자로 쓰면 강조 배경에서 4.5:1에 못 미친다.
  DropdownMenuItem: cn(
    dropdownMenu.DropdownMenuItem,
    "data-[variant=destructive]:data-[highlighted]:text-[color-mix(in_oklab,var(--sys-color-destructive)_85%,var(--sys-color-foreground))]",
  ),
  ...tooltip,
  ...tabs,
  TabsTrigger: cn(
    tabs.TabsTrigger,
    "h-full cursor-pointer gap-1.5 px-3 py-1 transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
  ),
};

// 앱에서는 선택한 테마만 포함하고 카탈로그에서는 같은 인터페이스로 전환한다.
export function useAppearance() {
  return appearance;
}
