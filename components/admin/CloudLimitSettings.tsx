"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  useCloudLimitQuery,
  useUpdateCloudLimitMutation,
} from "@/queries/admin/cloudLimit";
import { AdminSectionHeader } from "@/components/admin/AdminSection";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import {
  CLOUD_DAILY_LIMIT_MAX,
  DEFAULT_CLOUD_DAILY_LIMIT,
} from "@/constants/credit.constants";

const LOCKED_FIELD_CLASS = "disabled:opacity-100";
const GROUP_CLASS =
  "divide-y divide-border overflow-hidden rounded-xl border border-border bg-card";

interface FormState {
  limited: boolean;
  dailyLimit: string;
}

/** 크레딧 비용 설정 탭 아래에 두는 클라우드 모델 하루 생성 한도 */
export function CloudLimitSettingsComponent() {
  const { data, isLoading, error } = useCloudLimitQuery();
  const updateMutation = useUpdateCloudLimitMutation();

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<FormState>({
    limited: true,
    dailyLimit: String(DEFAULT_CLOUD_DAILY_LIMIT),
  });

  const savedLimited = data ? data.dailyLimit !== null : true;
  const limited = isEditing ? form.limited : savedLimited;
  const dailyLimitText = isEditing
    ? form.dailyLimit
    : String(data?.dailyLimit ?? DEFAULT_CLOUD_DAILY_LIMIT);

  const handleEdit = () => {
    if (!data) return;
    setForm({
      limited: data.dailyLimit !== null,
      dailyLimit: String(data.dailyLimit ?? DEFAULT_CLOUD_DAILY_LIMIT),
    });
    setIsEditing(true);
  };

  const handleSave = async () => {
    let dailyLimit: number | null = null;
    if (form.limited) {
      dailyLimit = Number(form.dailyLimit);
      if (
        form.dailyLimit.trim() === "" ||
        !Number.isInteger(dailyLimit) ||
        dailyLimit < 0 ||
        dailyLimit > CLOUD_DAILY_LIMIT_MAX
      ) {
        toast.error(
          `하루 한도는 0~${CLOUD_DAILY_LIMIT_MAX.toLocaleString()} 사이의 정수로 입력해주세요.`,
        );
        return;
      }
    }

    try {
      await updateMutation.mutateAsync(dailyLimit);
      toast.success("클라우드 생성 한도가 저장되었습니다.");
      setIsEditing(false);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "한도 저장에 실패했습니다.",
      );
    }
  };

  if (error) {
    return <div className="p-4 text-destructive">에러가 발생했습니다.</div>;
  }

  const locked = !isEditing;
  const used = data?.used ?? 0;
  const savedLimit = data?.dailyLimit ?? null;
  const reached = savedLimit !== null && used >= savedLimit;
  const usedPercent =
    savedLimit === null || savedLimit === 0
      ? reached
        ? 100
        : 0
      : Math.min(100, Math.round((used / savedLimit) * 100));

  return (
    <div className="space-y-4">
      <AdminSectionHeader
        title="클라우드 생성 한도"
        description="외부 API 모델(DALL-E 3·Google Imagen·Nano Banana)을 모두 합친 하루 생성 횟수입니다. KST 자정마다 다시 세고, 저장하면 다음 요청부터 적용됩니다."
        actions={
          !isEditing ? (
            <Button onClick={handleEdit} disabled={!data}>
              수정
            </Button>
          ) : (
            <>
              <Button onClick={handleSave} disabled={updateMutation.isPending}>
                저장
              </Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>
                취소
              </Button>
            </>
          )
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-36 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
      ) : (
        <>
          <div className={GROUP_CLASS}>
            <div className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  하루 한도 사용
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  끄면 횟수 제한 없이 생성합니다. 사용자 크레딧과 모델별 사용
                  여부는 그대로 적용됩니다.
                </p>
              </div>
              <Switch
                checked={limited}
                disabled={locked}
                onCheckedChange={(checked) =>
                  setForm((prev) => ({ ...prev, limited: checked }))
                }
                aria-label="하루 한도 사용"
              />
            </div>

            <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  하루 한도 (회)
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  성공했거나 진행 중인 생성만 세고, 실패해 환불한 생성은 세지
                  않습니다. 0이면 클라우드 모델 생성을 막습니다(최대{" "}
                  {CLOUD_DAILY_LIMIT_MAX.toLocaleString()}).
                </p>
              </div>
              <div className="w-full shrink-0 sm:w-40">
                <Input
                  type="number"
                  min={0}
                  max={CLOUD_DAILY_LIMIT_MAX}
                  step={1}
                  value={limited ? dailyLimitText : ""}
                  placeholder="제한 없음"
                  disabled={locked || !limited}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      dailyLimit: event.target.value,
                    }))
                  }
                  className={cn("tabular-nums", locked && LOCKED_FIELD_CLASS)}
                  aria-label="하루 한도"
                />
              </div>
            </div>
          </div>

          {data && (
            <div className="rounded-xl border border-border bg-card p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm font-medium text-foreground">오늘 사용</p>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {data.dateKey} (KST) 기준
                </span>
              </div>
              <p className="mt-1.5 text-2xl font-bold text-foreground tabular-nums">
                {used.toLocaleString()}
                <span className="ml-1 text-sm font-normal text-muted-foreground">
                  {savedLimit === null
                    ? "회 · 제한 없음"
                    : `/ ${savedLimit.toLocaleString()}회`}
                </span>
              </p>
              {savedLimit !== null && (
                <div
                  className="mt-3 h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label="오늘 사용량"
                  aria-valuemin={0}
                  aria-valuemax={savedLimit}
                  aria-valuenow={used}
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-[width]",
                      reached ? "bg-destructive" : "bg-primary",
                    )}
                    style={{ width: `${usedPercent}%` }}
                  />
                </div>
              )}
              {reached && (
                <p className="mt-2 text-xs text-destructive">
                  오늘 한도에 도달해 클라우드 모델 생성을 받지 않고 있습니다.
                </p>
              )}
              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                {data.byModel.map((item) => (
                  <li key={item.model}>
                    {item.label}{" "}
                    <span className="font-medium text-foreground tabular-nums">
                      {item.count.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
