"use client";

import { useLayoutEffect } from "react";
import { restoreLayoutHints } from "@/lib/layoutHints";

/** 언어를 바꿔 루트 레이아웃이 다시 마운트될 때, 화면을 그리기 전에 배치 힌트를 되살린다. */
export function LayoutHintRestorer() {
  useLayoutEffect(restoreLayoutHints, []);
  return null;
}
