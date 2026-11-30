"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { INLINE_NUMBER_INPUT_CLASS } from "@/components/admin/AdminSection";
import { cn } from "@/lib/utils";

// 읽기·편집 두 상태가 같은 크기(w-24 × h-8) 상자를 차지해 행 높이와 열 너비가 그대로다.
// 단위("크레딧")는 머리글에 두어 칸마다 반복하지 않는다.
const CELL_CLASS = "flex h-8 w-24 items-center";

export function CreditSettingCell({
  initialValue,
  isEditing,
  onChange,
}: {
  initialValue: number;
  isEditing: boolean;
  onChange: (value: number) => void;
}) {
  const [inputValue, setInputValue] = useState(initialValue.toString());

  useEffect(() => {
    setInputValue(initialValue.toString());
  }, [initialValue, isEditing]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    const num = parseInt(e.target.value);
    if (!isNaN(num) && num >= 0) onChange(num);
    else if (e.target.value === "") onChange(0);
  };

  return (
    <div className={CELL_CLASS}>
      {isEditing ? (
        <Input
          type="number"
          value={inputValue}
          onChange={handleChange}
          aria-label="크레딧 비용"
          className={cn(INLINE_NUMBER_INPUT_CLASS, "w-[93px] shrink-0")}
          min="0"
        />
      ) : (
        <span className="truncate tabular-nums">{initialValue}</span>
      )}
    </div>
  );
}
