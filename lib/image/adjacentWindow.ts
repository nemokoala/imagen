/**
 * 이미지 상세 아래 이웃 이미지 줄에 놓을 이전·다음 이미지를 고른다.
 *
 * 한쪽에 `perSide`개씩 놓는 것이 기본이다. 한쪽이 모자라면(가장 최신·가장 오래된 이미지 근처)
 * 모자란 만큼 반대쪽에서 더 가져와, 어느 이미지에서나 줄의 칸 수(`perSide * 2`)를 맞춘다.
 * 그래야 최신 이미지를 열었을 때 줄이 반만 차 보이지 않는다.
 *
 * `prev`·`next`는 지금 이미지에 가까운 순이어야 하고, 각각 `perSide * 2`개까지 넉넉히 가져와 넘긴다.
 * 가까운 쪽부터 남기고 먼 쪽을 버린다.
 */
export function pickAdjacentWindow<T>(
  prev: T[],
  next: T[],
  perSide: number,
): { prev: T[]; next: T[] } {
  const total = perSide * 2;
  // 다음이 perSide보다 모자라면 그만큼 이전을 더 쓴다. 이전 수가 정해진 뒤 남은 칸을 다음으로 채운다.
  const prevCount = Math.min(
    prev.length,
    Math.max(perSide, total - next.length),
  );
  const nextCount = Math.min(next.length, total - prevCount);
  return { prev: prev.slice(0, prevCount), next: next.slice(0, nextCount) };
}
