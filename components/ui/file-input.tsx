"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

// 화면에 보이지 않는 파일 선택 input. 버튼·업로드 영역에서 ref로 열거나(`ref.current?.click()`)
// label의 htmlFor로 연결해 쓴다.
// - 고른 파일은 배열로 넘긴다. 바로 아래에서 value를 비우므로 FileList를 들고 있지 않게 한다.
// - 고른 뒤 value를 비워 같은 파일을 다시 골라도 change가 나게 한다.
// - display:none(hidden)이 아니라 sr-only라서 label로 열거나 포커스를 받을 수 있다.
function FileInput({
  className,
  onFilesSelected,
  ...props
}: Omit<React.ComponentProps<"input">, "type" | "onChange"> & {
  onFilesSelected: (files: File[]) => void;
}) {
  return (
    <input
      type="file"
      data-slot="file-input"
      className={cn("sr-only", className)}
      onChange={(event) => {
        const files = Array.from(event.target.files ?? []);
        event.target.value = "";
        if (files.length) onFilesSelected(files);
      }}
      {...props}
    />
  );
}

export { FileInput };
