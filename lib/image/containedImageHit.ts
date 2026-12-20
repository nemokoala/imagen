interface Point {
  x: number;
  y: number;
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface Size {
  width: number;
  height: number;
}

/**
 * `object-contain`으로 상자에 맞춘 이미지에서 점이 실제로 그려진 픽셀 위인지 본다.
 *
 * `object-contain` 이미지는 요소 상자 전체를 차지하지만 비율이 다르면 남는 곳이 비어 보인다.
 * 클릭 대상은 그 빈 곳에서도 `<img>`이므로, 빈 곳 클릭을 가려내려면 그려진 사각형을 계산해야 한다.
 * 크기를 모르는(아직 불러오지 않은) 이미지는 보이는 것이 없으니 이미지가 아닌 것으로 본다.
 */
export function isPointOnContainedImage(
  point: Point,
  box: Box,
  natural: Size,
): boolean {
  if (natural.width <= 0 || natural.height <= 0) return false;

  const scale = Math.min(
    box.width / natural.width,
    box.height / natural.height,
  );
  const width = natural.width * scale;
  const height = natural.height * scale;
  const left = box.left + (box.width - width) / 2;
  const top = box.top + (box.height - height) / 2;

  return (
    point.x >= left &&
    point.x <= left + width &&
    point.y >= top &&
    point.y <= top + height
  );
}
