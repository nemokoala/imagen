import { useTranslations } from "next-intl";
import { Checkbox } from "@/components/ui/checkbox";

/**
 * 생성·편집 폼의 "프롬프트 보정" 체크박스. 값은 생성 페이지가 들고 두 탭이 함께 쓴다.
 * 보정 결과가 이미지 페이지에 공개된다는 것을 켜기 전에 알 수 있게 설명을 같이 둔다.
 * 관리자가 보정을 꺼 두면(allowed=false) 꺼진 채로 잠그고 이유를 보여 준다. 사용자의 선택은 그대로 기억해 두어
 * 관리자가 다시 켜면 원래 선택으로 돌아온다.
 */
export function PromptEnhanceCheckbox({
  id,
  checked,
  onCheckedChange,
  allowed,
  disabled,
  description,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  allowed: boolean;
  disabled?: boolean;
  description: string;
}) {
  const t = useTranslations("generate.enhance");
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox
        id={id}
        checked={allowed && checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        disabled={disabled || !allowed}
        className="mt-0.5"
      />
      <label
        htmlFor={id}
        className={
          allowed && !disabled
            ? "min-w-0 cursor-pointer space-y-0.5"
            : "min-w-0 cursor-not-allowed space-y-0.5"
        }
      >
        <span className="block text-sm font-medium text-foreground">
          {t("label")}
        </span>
        <span className="block break-keep text-xs text-muted-foreground">
          {allowed ? description : t("disabledByAdmin")}
        </span>
      </label>
    </div>
  );
}
