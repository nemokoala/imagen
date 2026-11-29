"use client";

import { useEditor } from "../editor-context";

export function EditorCanvas() {
  const { canvasElRef } = useEditor();

  return (
    // 사진이 돋보이도록 테마와 상관없이 어두운 작업 영역을 쓴다. `dark`로 이 영역만 다크 토큰을 받는다.
    <div className="dark flex flex-1 items-center justify-center overflow-auto rounded-lg bg-card">
      <canvas ref={canvasElRef} />
    </div>
  );
}
