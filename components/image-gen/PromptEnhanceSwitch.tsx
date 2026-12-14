import { useTranslations } from "next-intl";
import { Switch } from "@/components/ui/switch";
import { InfoHint } from "@/components/common/InfoHint";

/**
 * 생성·편집 폼의 "프롬프트 보정" 스위치. 값은 생성 페이지가 들고 두 탭이 함께 쓴다.
 * 보정 결과가 이미지 페이지에 공개된다는 설명은 정보 아이콘에 넣어 폼을 가볍게 둔다.
 * 관리자가 보정을 꺼 두면(allowed=false) 꺼진 채로 잠그고, 왜 못 켜는지는 바로 보이게 문구로 둔다.
 * 사용자의 선택은 그대로 기억해 두어 관리자가 다시 켜면 원래 선택으로 돌아온다.
 */
export function PromptEnhanceSwitch({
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
  const isLocked = disabled || !allowed;
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2">
        <Switch
          id={id}
          checked={allowed && checked}
          onCheckedChange={onCheckedChange}
          disabled={isLocked}
        />
        <label
          htmlFor={id}
          className={
            isLocked
              ? "cursor-not-allowed text-sm font-medium text-foreground"
              : "cursor-pointer text-sm font-medium text-foreground"
          }
        >
          {t("label")}
        </label>
        <InfoHint label={t("infoLabel")}>{description}</InfoHint>
      </div>
      {!allowed && (
        <p className="break-keep text-xs text-muted-foreground">
          {t("disabledByAdmin")}
        </p>
      )}
    </div>
  );
}
