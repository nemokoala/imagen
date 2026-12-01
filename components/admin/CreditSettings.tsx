"use client";

import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import {
  useGetCreditSettingsQuery,
  useUpdateCreditSettingsMutation,
} from "@/queries/admin/creditSettings";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { CreditSettings } from "@/lib/services/admin/creditSettingsService";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/ui/data-table";
import { CreditSettingCell } from "@/components/admin/CreditSettingCell";
import { Switch } from "@/components/ui/switch";
import { AdminSectionHeader } from "@/components/admin/AdminSection";
import { cn } from "@/lib/utils";
import { isLocalModel } from "@/constants/model.constants";
import {
  CREDIT_MODEL_SETTING_OPTIONS,
  CreditModelEnabledKey,
  CreditModelKey,
} from "@/constants/credit.constants";

type SettingRow = {
  creditKey: CreditModelKey;
  enabledKey: CreditModelEnabledKey;
  name: string;
  isLocal: boolean;
  cost: number;
  enabled: boolean;
};

function ModelEnabledCell({
  initialValue,
  isEditing,
  onChange,
}: {
  initialValue: boolean;
  isEditing: boolean;
  onChange: (value: boolean) => void;
}) {
  const [checked, setChecked] = useState(initialValue);

  useEffect(() => {
    setChecked(initialValue);
  }, [initialValue, isEditing]);

  // 읽기·편집 두 상태가 같은 크기(w-24 × h-8) 상자를 차지해 행 높이와 열 너비가 그대로다.
  return (
    <div className="flex h-8 w-24 items-center">
      {isEditing ? (
        <label className="flex items-center gap-2">
          <Switch
            checked={checked}
            onCheckedChange={(next) => {
              setChecked(next);
              onChange(next);
            }}
          />
          <span
            className={checked ? "text-foreground" : "text-muted-foreground"}
          >
            {checked ? "사용" : "중지"}
          </span>
        </label>
      ) : (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
            initialValue
              ? "bg-success/10 text-success"
              : "bg-muted text-muted-foreground",
          )}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {initialValue ? "사용" : "중지"}
        </span>
      )}
    </div>
  );
}

export function CreditSettingsComponent() {
  const { data, isLoading, error } = useGetCreditSettingsQuery();
  const updateMutation = useUpdateCreditSettingsMutation();

  const editingValuesRef = useRef<Partial<CreditSettings>>({});
  const [isEditing, setIsEditing] = useState(false);

  const handleEdit = () => {
    if (data) {
      editingValuesRef.current = { ...data };
      setIsEditing(true);
    }
  };

  const handleCancel = () => {
    editingValuesRef.current = {};
    setIsEditing(false);
  };

  const handleCreditChange = useCallback(
    (key: CreditModelKey, value: number) => {
      editingValuesRef.current[key] = value;
    },
    [],
  );

  const handleEnabledChange = useCallback(
    (key: CreditModelEnabledKey, value: boolean) => {
      editingValuesRef.current[key] = value;
    },
    [],
  );

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync(editingValuesRef.current);
      toast.success("크레딧 설정이 저장되었습니다.");
      editingValuesRef.current = {};
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      toast.error("크레딧 설정 저장에 실패했습니다.");
    }
  };

  const tableData = useMemo<SettingRow[]>(() => {
    return CREDIT_MODEL_SETTING_OPTIONS.map((option) => ({
      creditKey: option.creditKey,
      enabledKey: option.enabledKey,
      name: option.label,
      isLocal: isLocalModel(option.model),
      cost: data?.[option.creditKey] ?? option.defaultCost,
      enabled: data?.[option.enabledKey] ?? true,
    }));
  }, [data]);

  const columns = useMemo<ColumnDef<SettingRow>[]>(
    () => [
      {
        accessorKey: "name",
        header: "모델",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-medium">{row.original.name}</span>
            {/* 로컬 모델은 집 AI 서버가 켜져야 대기열에서 생성된다 */}
            {row.original.isLocal && (
              <span className="text-xs text-muted-foreground">로컬</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "enabled",
        header: "사용 여부",
        cell: ({ row }) => (
          <ModelEnabledCell
            initialValue={row.original.enabled}
            isEditing={isEditing}
            onChange={(value) =>
              handleEnabledChange(row.original.enabledKey, value)
            }
          />
        ),
      },
      {
        accessorKey: "cost",
        header: "비용(크레딧)",
        cell: ({ row }) => (
          <CreditSettingCell
            initialValue={row.original.cost}
            isEditing={isEditing}
            onChange={(value) =>
              handleCreditChange(row.original.creditKey, value)
            }
          />
        ),
      },
    ],
    [isEditing, handleCreditChange, handleEnabledChange],
  );

  if (error) {
    return <div className="p-4 text-destructive">에러가 발생했습니다.</div>;
  }

  return (
    <div className="space-y-4">
      {/* 저장하면 바로 적용된다는 안내는 편집할 때만 끼워 넣지 않고 늘 제목 아래에 둔다.
          끼워 넣으면 편집을 여닫을 때마다 아래 내용이 밀린다. */}
      <AdminSectionHeader
        title="크레딧 비용 설정"
        description="모델별 사용 여부와 생성 1회에 차감할 크레딧입니다. 저장하면 바로 적용됩니다."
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

      <DataTable
        columns={columns}
        data={isLoading ? [] : tableData}
        isLoading={isLoading}
        loadingRows={CREDIT_MODEL_SETTING_OPTIONS.length}
      />
    </div>
  );
}
