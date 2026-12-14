import { useEffect, useMemo } from "react";
import { Badge } from "../ui/badge";
import { MiniDot } from "../common/MiniDot";
import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../ui/select";
import { useGetCreditSettingsQuery } from "@/queries/admin/creditSettings";
import { Model } from "@/types/model.interfaces";
import { isLocalModel } from "@/constants/model.constants";
import {
  CREDIT_MODEL_SETTING_OPTIONS,
  MODEL_CREDIT_SETTINGS,
} from "@/constants/credit.constants";

export const ModelSelect = ({
  model,
  setModel,
  isModelHealthy,
  isHealthLoading,
  models,
  disabled = false,
}: {
  model: Model;
  setModel: (value: Model) => void;
  isModelHealthy: (model: Model) => boolean;
  isHealthLoading: boolean;
  /** 고를 수 있는 모델(예: 편집 탭은 편집 모델만). 없으면 모든 모델이다. */
  models?: readonly Model[];
  disabled?: boolean;
}) => {
  const t = useTranslations("generate.modelSelect");
  const {
    data: creditSettings,
    isLoading: isCreditSettingsLoading,
    error: creditSettingsError,
  } = useGetCreditSettingsQuery();

  // 자동 전환·"고를 모델 없음" 판정도 같은 목록으로 해야 편집 탭이 편집 못 하는 모델로 넘어가지 않는다.
  const modelOptions = useMemo(() => {
    return CREDIT_MODEL_SETTING_OPTIONS.filter(
      (option) => !models || models.includes(option.model),
    ).map((option) => {
      const isEnabled = creditSettings?.[option.enabledKey] ?? false;
      const isHealthy = isModelHealthy(option.model);

      return {
        ...option,
        isEnabled,
        isHealthy,
        // 로컬 모델은 서버가 꺼져 있어도 대기열 예약으로 고를 수 있다.
        isAvailable: isEnabled && (isHealthy || isLocalModel(option.model)),
      };
    });
  }, [creditSettings, isModelHealthy, models]);

  useEffect(() => {
    if (isHealthLoading || isCreditSettingsLoading || creditSettingsError) {
      return;
    }

    const selectedOption = modelOptions.find(
      (option) => option.model === model,
    );
    if (selectedOption?.isAvailable) return;

    const nextAvailableOption = modelOptions.find(
      (option) => option.isAvailable,
    );
    if (nextAvailableOption) {
      setModel(nextAvailableOption.model);
    }
  }, [
    isHealthLoading,
    isCreditSettingsLoading,
    creditSettingsError,
    model,
    modelOptions,
    setModel,
  ]);

  const getModelDisplayText = (modelValue: Model) => {
    return MODEL_CREDIT_SETTINGS[modelValue]?.label ?? t("placeholder");
  };

  const getModelOption = (modelValue: Model) =>
    modelOptions.find((option) => option.model === modelValue);

  const getCreditText = (modelValue: Model) => {
    const option = getModelOption(modelValue);
    if (!option) return null;

    if (isCreditSettingsLoading) {
      return (
        <Badge variant="outline">
          <MiniDot tone="muted" />
          {t("checking")}
        </Badge>
      );
    }

    if (creditSettingsError || !creditSettings) {
      return (
        <Badge variant="outline">
          <MiniDot tone="destructive" />
          {t("settingsError")}
        </Badge>
      );
    }

    if (!option.isEnabled) {
      return (
        <Badge variant="outline">
          <MiniDot tone="destructive" />
          {t("stopped")}
        </Badge>
      );
    }

    if (!option.isHealthy) {
      return (
        <Badge variant="outline">
          <MiniDot
            tone={isLocalModel(option.model) ? "warning" : "destructive"}
          />
          {isLocalModel(option.model) ? t("offlineQueue") : t("offline")}
        </Badge>
      );
    }

    return (
      <Badge variant="outline">
        <MiniDot />
        {t("creditCost", { cost: creditSettings[option.creditKey] })}
      </Badge>
    );
  };

  const hasAvailableModel = modelOptions.some((option) => option.isAvailable);
  // 관리자가 중지한 모델은 목록에서 아예 뺀다. 오프라인처럼 잠깐 못 쓰는 모델은
  // 상태를 보여 주려고 비활성으로 남겨 둔다.
  const visibleOptions = modelOptions.filter((option) => option.isEnabled);

  return (
    <Select
      value={model}
      onValueChange={(value: Model) => setModel(value)}
      disabled={
        disabled ||
        isHealthLoading ||
        isCreditSettingsLoading ||
        Boolean(creditSettingsError) ||
        !hasAvailableModel
      }
    >
      <SelectTrigger className="w-full transition-colors">
        <SelectValue placeholder={t("placeholder")}>
          <div className="flex items-center gap-2">
            {isHealthLoading || isCreditSettingsLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">
                  {t("loadingSettings")}
                </span>
              </>
            ) : creditSettings && visibleOptions.length === 0 ? (
              <span className="text-muted-foreground">{t("noModels")}</span>
            ) : (
              <>
                {getCreditText(model)}
                {getModelDisplayText(model)}
              </>
            )}
          </div>
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        {visibleOptions.map((option) => (
          <SelectItem
            key={option.model}
            value={option.model}
            disabled={!option.isAvailable}
          >
            {getCreditText(option.model)}
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
