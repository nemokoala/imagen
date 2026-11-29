import * as React from "react";

import { cn } from "@/lib/utils";

// 모양을 정하지 않은 클릭 영역. 이미지 확대, 썸네일, 업로드 영역, 캐러셀 점처럼
// Button의 변형으로 담기지 않는 모양에 쓴다. 모양은 쓰는 쪽 className이 정하고,
// 여기서는 모든 클릭 영역이 같아야 하는 것만 준다:
// - type="button": 폼 안에 있어도 제출하지 않는다.
// - 키보드 포커스 링: div·Label에 onClick을 달면 키보드로 누를 수 없고 링도 없다.
// - 비활성 커서
function PlainButton({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type={type}
      data-slot="plain-button"
      className={cn(
        "cursor-pointer outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

export { PlainButton };
