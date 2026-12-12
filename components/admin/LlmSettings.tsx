"use client";

import { useState } from "react";
import {
  useGetLlmSettingsQuery,
  useUpdateLlmSettingsMutation,
} from "@/queries/admin/llmSettings";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { LlmSettings } from "@/lib/services/admin/llmSettingsService";
import { AdminSectionHeader } from "@/components/admin/AdminSection";
import { cn } from "@/lib/utils";
import {
  DEFAULT_GEMINI_MODEL,
  DEFAULT_LLM_PROVIDER,
  DEFAULT_OLLAMA_MODEL,
  GEMINI_MODEL_OPTIONS,
  LLM_PROVIDER_OPTIONS,
  OLLAMA_MODEL_OPTIONS,
} from "@/constants/llm.constants";

// 읽기 상태의 잠긴 Select·입력칸. 현재 값이 또렷이 읽혀야 하므로 흐리게 하지 않고,
// 화살표만 숨겨 고를 수 없는 상태임을 보인다. 화살표 자리는 남겨 두어 크기가 그대로다.
const LOCKED_FIELD_CLASS = "disabled:opacity-100 [&>svg]:invisible";

// 설정 묶음은 카드로 띄우지 않고 한 테두리 안에서 구분선으로 나눈다(생성 요청 목록과 같은 모양).
const GROUP_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

function SettingGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <div className={GROUP_CLASS}>{children}</div>
    </section>
  );
}

/**
 * 왼쪽에 이름·설명, 오른쪽에 컨트롤. 좁은 화면에서는 컨트롤이 아래로 내려간다.
 * 넓은 화면(lg)에서는 두 묶음이 좌우 두 열로 나뉘어 칸이 좁아지므로 다시 위아래로 쌓는다.
 */
function SettingRow({
  title,
  description,
  children,
  controlClassName = "w-full sm:w-80 lg:w-full",
}: {
  title: string;
  description?: React.ReactNode;
  children: React.ReactNode;
  controlClassName?: string;
}) {
  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between lg:flex-col lg:items-stretch">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && (
          <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
        )}
      </div>
      <div className={cn("shrink-0", controlClassName)}>{children}</div>
    </div>
  );
}

/** 기능 켜기·끄기 줄. 좁은 화면에서도 스위치를 설명 오른쪽에 둔다. */
function SwitchRow({
  title,
  description,
  checked,
  disabled,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  disabled: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        aria-label={title}
      />
    </div>
  );
}

export function LlmSettingsComponent() {
  const { data, isLoading, error } = useGetLlmSettingsQuery();
  const updateMutation = useUpdateLlmSettingsMutation();

  const [editingValues, setEditingValues] = useState<Partial<LlmSettings>>({});
  const [isEditing, setIsEditing] = useState(false);

  const currentProvider =
    editingValues.provider ?? data?.provider ?? DEFAULT_LLM_PROVIDER;
  const currentGeminiModel =
    editingValues.geminiModel ?? data?.geminiModel ?? DEFAULT_GEMINI_MODEL;
  const currentOllamaModel =
    editingValues.ollamaModel ?? data?.ollamaModel ?? DEFAULT_OLLAMA_MODEL;
  const currentPromptEnhanceEnabled =
    editingValues.promptEnhanceEnabled ?? data?.promptEnhanceEnabled ?? true;
  const currentCategoryEnabled =
    editingValues.categoryEnabled ?? data?.categoryEnabled ?? true;
  const currentSexualContentFilterEnabled =
    editingValues.sexualContentFilterEnabled ??
    data?.sexualContentFilterEnabled ??
    false;
  const selectedOllamaPreset = OLLAMA_MODEL_OPTIONS.some(
    (option) => option.value === currentOllamaModel,
  )
    ? currentOllamaModel
    : "custom";

  const handleEdit = () => {
    if (data) {
      setEditingValues(data);
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    setEditingValues({});
    setIsEditing(false);
  };

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync(editingValues);
      toast.success("LLM 설정이 저장되었습니다.");
      setIsEditing(false);
      setEditingValues({});
    } catch {
      toast.error("LLM 설정 저장에 실패했습니다.");
    }
  };

  if (error)
    return <div className="p-4 text-destructive">에러가 발생했습니다.</div>;

  // 읽기 상태에서도 편집 때와 같은 컨트롤을 잠가서 그린다.
  // 글자로 바꿔 그리면 Select·입력칸 높이만큼 줄 높이가 달라져 수정을 누를 때마다 화면이 밀린다.
  const locked = !isEditing;

  return (
    <div className="space-y-6">
      {/* 저장하면 바로 적용된다는 안내는 편집할 때만 끼워 넣지 않고 늘 제목 아래에 둔다. */}
      <AdminSectionHeader
        title="LLM 텍스트 모델 설정"
        description="프롬프트 번역·보정·카테고리 추천에 쓰는 기능과 모델입니다. 저장하면 바로 적용됩니다."
        actions={
          !isEditing ? (
            <Button onClick={handleEdit} disabled={!data}>
              수정
            </Button>
          ) : (
            // "수정"이 있던 맨 오른쪽 자리에 "취소"가 온다. 수정을 두 번 눌러도 저장되지 않는다.
            <>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                저장
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                취소
              </Button>
            </>
          )
        }
      />

      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-60 w-full rounded-xl" />
          <Skeleton className="h-60 w-full rounded-xl" />
        </div>
      ) : (
        // 다른 탭과 같은 폭을 쓰되, 넓은 화면에서 한 줄이 너무 길어지지 않게 두 묶음을 좌우로 놓는다.
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <SettingGroup title="기능">
            {/* 번역(SDXL용 영어 변환)은 끄면 로컬 모델 품질이 떨어져 스위치 없이 늘 돈다. */}
            <SwitchRow
              title="프롬프트 보정"
              description="생성·편집 폼의 프롬프트 보정을 허용. 끄면 사용자가 켜 두어도 보정하지 않음"
              checked={currentPromptEnhanceEnabled}
              disabled={locked}
              onCheckedChange={(checked) =>
                setEditingValues((prev) => ({
                  ...prev,
                  promptEnhanceEnabled: checked,
                }))
              }
            />
            <SwitchRow
              title="카테고리 추천"
              description="프롬프트 내용을 분석해 카테고리 자동 분류"
              checked={currentCategoryEnabled}
              disabled={locked}
              onCheckedChange={(checked) =>
                setEditingValues((prev) => ({
                  ...prev,
                  categoryEnabled: checked,
                }))
              }
            />
            <SwitchRow
              title="선정성 프롬프트 필터"
              description="Qwen 이미지 생성·편집 시 JEV로 선정적인 요청을 차단"
              checked={currentSexualContentFilterEnabled}
              disabled={locked}
              onCheckedChange={(checked) =>
                setEditingValues((prev) => ({
                  ...prev,
                  sexualContentFilterEnabled: checked,
                }))
              }
            />
          </SettingGroup>

          <SettingGroup title="텍스트 모델">
            <SettingRow
              title="프로바이더"
              description={
                LLM_PROVIDER_OPTIONS.find((o) => o.value === currentProvider)
                  ?.description
              }
            >
              <Select
                value={currentProvider}
                onValueChange={(value) =>
                  setEditingValues((prev) => ({ ...prev, provider: value }))
                }
                disabled={locked}
              >
                <SelectTrigger
                  className={cn("w-full", locked && LOCKED_FIELD_CLASS)}
                  aria-label="프로바이더"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LLM_PROVIDER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </SettingRow>

            {currentProvider === "gemini" && (
              <SettingRow
                title="Gemini 모델"
                description="요금은 100만 토큰 기준입니다."
              >
                <Select
                  value={currentGeminiModel}
                  onValueChange={(value) =>
                    setEditingValues((prev) => ({
                      ...prev,
                      geminiModel: value,
                    }))
                  }
                  disabled={locked}
                >
                  <SelectTrigger
                    className={cn("w-full", locked && LOCKED_FIELD_CLASS)}
                    aria-label="Gemini 모델"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {GEMINI_MODEL_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}{" "}
                        <span className="text-muted-foreground">
                          ({option.cost})
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </SettingRow>
            )}

            {currentProvider === "ollama" && (
              <SettingRow
                title="Ollama 모델"
                description="Ollama에 설치된 모델 태그입니다. 번역과 JEV 추천 실패 시 대체 추천에 사용됩니다."
              >
                <div className="space-y-2">
                  <Select
                    value={selectedOllamaPreset}
                    onValueChange={(value) => {
                      if (value === "custom") return;
                      setEditingValues((prev) => ({
                        ...prev,
                        ollamaModel: value,
                      }));
                    }}
                    disabled={locked}
                  >
                    <SelectTrigger
                      className={cn("w-full", locked && LOCKED_FIELD_CLASS)}
                      aria-label="Ollama 모델"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {OLLAMA_MODEL_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}{" "}
                          <span className="text-muted-foreground">
                            ({option.value})
                          </span>
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">직접 입력</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={currentOllamaModel}
                    onChange={(event) =>
                      setEditingValues((prev) => ({
                        ...prev,
                        ollamaModel: event.target.value,
                      }))
                    }
                    placeholder="예: gemma4:e2b, gemma4:e4b"
                    disabled={locked}
                    className={cn(locked && LOCKED_FIELD_CLASS)}
                    aria-label="Ollama 모델 태그"
                  />
                </div>
              </SettingRow>
            )}
          </SettingGroup>
        </div>
      )}
    </div>
  );
}
