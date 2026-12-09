import { Checkbox } from "@/components/ui/checkbox";

/**
 * 생성·편집 폼의 "프롬프트 보정" 체크박스. 값은 생성 페이지가 들고 두 탭이 함께 쓴다.
 * 보정 결과가 이미지 페이지에 공개된다는 것을 켜기 전에 알 수 있게 설명을 같이 둔다.
 */
export function PromptEnhanceCheckbox({
  id,
  checked,
  onCheckedChange,
  disabled,
  description,
}: {
  id: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  description: string;
}) {
  return (
    <div className="flex items-start gap-2.5">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onCheckedChange(value === true)}
        disabled={disabled}
        className="mt-0.5"
      />
      <label htmlFor={id} className="min-w-0 cursor-pointer space-y-0.5">
        <span className="block text-sm font-medium text-foreground">
          프롬프트 보정
        </span>
        <span className="block break-keep text-xs text-muted-foreground">
          {description}
        </span>
      </label>
    </div>
  );
}
