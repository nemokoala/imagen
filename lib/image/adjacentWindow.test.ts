import { describe, expect, test } from "vitest";
import { pickAdjacentWindow } from "./adjacentWindow";

/** 지금 이미지에 가까운 순으로 n개. 이전은 -1, -2 …, 다음은 +1, +2 … */
const prev = (n: number) => Array.from({ length: n }, (_, i) => -(i + 1));
const next = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

describe("pickAdjacentWindow", () => {
  test("양쪽이 넉넉하면 한쪽에 정한 수만큼 고른다", () => {
    expect(pickAdjacentWindow(prev(6), next(6), 3)).toEqual({
      prev: [-1, -2, -3],
      next: [1, 2, 3],
    });
  });

  test("가장 최신 이미지(다음이 없음)는 이전에서 모두 채운다", () => {
    expect(pickAdjacentWindow(prev(6), [], 3)).toEqual({
      prev: [-1, -2, -3, -4, -5, -6],
      next: [],
    });
  });

  test("가장 오래된 이미지(이전이 없음)는 다음에서 모두 채운다", () => {
    expect(pickAdjacentWindow([], next(6), 3)).toEqual({
      prev: [],
      next: [1, 2, 3, 4, 5, 6],
    });
  });

  test("한쪽이 조금 모자라면 모자란 만큼만 반대쪽에서 더 가져온다", () => {
    expect(pickAdjacentWindow(prev(6), next(1), 3)).toEqual({
      prev: [-1, -2, -3, -4, -5],
      next: [1],
    });
    expect(pickAdjacentWindow(prev(2), next(6), 3)).toEqual({
      prev: [-1, -2],
      next: [1, 2, 3, 4],
    });
  });

  test("전체가 모자라면 있는 만큼만 보여 준다", () => {
    expect(pickAdjacentWindow(prev(1), next(2), 3)).toEqual({
      prev: [-1],
      next: [1, 2],
    });
    expect(pickAdjacentWindow([], [], 3)).toEqual({ prev: [], next: [] });
  });

  test("지금 이미지에 가까운 것부터 고른다(먼 것을 버린다)", () => {
    // 서버가 넉넉히 가져온 뒤 자르므로, 앞쪽(가까운 쪽)이 남아야 한다
    const { prev: picked } = pickAdjacentWindow(prev(6), next(6), 2);
    expect(picked).toEqual([-1, -2]);
  });
});
