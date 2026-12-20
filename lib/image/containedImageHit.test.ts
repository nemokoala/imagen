import { describe, expect, test } from "vitest";
import { isPointOnContainedImage } from "./containedImageHit";

// 1000×500 상자에 정사각형 이미지를 맞추면 가운데 500×500(x 250~750)에 그려지고 좌우가 빈다.
const wideBox = { left: 0, top: 0, width: 1000, height: 500 };
const square = { width: 1024, height: 1024 };

// 400×800 상자에 정사각형 이미지를 맞추면 가운데 400×400(y 200~600)에 그려지고 위아래가 빈다.
const tallBox = { left: 0, top: 0, width: 400, height: 800 };

describe("isPointOnContainedImage", () => {
  test("가로로 넓은 상자에서 그려진 이미지 위는 이미지다", () => {
    expect(isPointOnContainedImage({ x: 500, y: 250 }, wideBox, square)).toBe(
      true,
    );
  });

  test("가로로 넓은 상자에서 좌우 빈 곳은 이미지가 아니다", () => {
    expect(isPointOnContainedImage({ x: 100, y: 250 }, wideBox, square)).toBe(
      false,
    );
    expect(isPointOnContainedImage({ x: 900, y: 250 }, wideBox, square)).toBe(
      false,
    );
  });

  test("세로로 긴 상자에서 위아래 빈 곳은 이미지가 아니다", () => {
    expect(isPointOnContainedImage({ x: 200, y: 100 }, tallBox, square)).toBe(
      false,
    );
    expect(isPointOnContainedImage({ x: 200, y: 700 }, tallBox, square)).toBe(
      false,
    );
    expect(isPointOnContainedImage({ x: 200, y: 400 }, tallBox, square)).toBe(
      true,
    );
  });

  test("상자가 화면 안쪽에 있어도 상자 위치를 기준으로 판단한다", () => {
    const box = { left: 100, top: 50, width: 1000, height: 500 };
    expect(isPointOnContainedImage({ x: 400, y: 300 }, box, square)).toBe(true);
    expect(isPointOnContainedImage({ x: 300, y: 300 }, box, square)).toBe(
      false,
    );
  });

  test("아직 불러오지 않아 크기를 모르는 이미지는 보이지 않으므로 이미지가 아니다", () => {
    expect(
      isPointOnContainedImage({ x: 500, y: 250 }, wideBox, {
        width: 0,
        height: 0,
      }),
    ).toBe(false);
  });
});
