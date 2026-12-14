import sharp from "sharp";
import { describe, expect, test } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import {
  closestGeminiAspectRatio,
  closestRatio,
  readImageSize,
} from "./imageDimensions";
import { GenerationFailedError } from "./localServer";

const image = (width: number, height: number) =>
  sharp({
    create: { width, height, channels: 3, background: { r: 0, g: 0, b: 0 } },
  });

describe("closestRatio", () => {
  test.each([
    [1024, 1024, ImageRatio.RATIO_1_1],
    [768, 1376, ImageRatio.RATIO_9_16],
    [1376, 768, ImageRatio.RATIO_16_9],
    // 3:4 사진은 갤러리 필터에서 9:16으로 분류된다(local-jobs.md).
    [900, 1200, ImageRatio.RATIO_9_16],
  ])("%dx%d → %s", (width, height, expected) => {
    expect(closestRatio(width, height)).toBe(expected);
  });
});

describe("closestGeminiAspectRatio", () => {
  test.each([
    [1000, 1000, "1:1"],
    [1080, 1920, "9:16"],
    [1920, 1080, "16:9"],
    [3024, 4032, "3:4"],
    [4032, 3024, "4:3"],
    [1200, 800, "3:2"],
    [800, 1200, "2:3"],
    [2560, 1080, "21:9"],
  ])("원본 %dx%d → %s", (width, height, expected) => {
    expect(closestGeminiAspectRatio(width, height)).toBe(expected);
  });

  test("세로가 아주 긴 원본은 지원하는 가장 긴 세로 비율로 둔다", () => {
    expect(closestGeminiAspectRatio(500, 2000)).toBe("9:16");
  });
});

describe("readImageSize", () => {
  test("PNG와 JPEG 모두 크기를 읽는다", async () => {
    expect(await readImageSize(await image(30, 20).png().toBuffer())).toEqual({
      width: 30,
      height: 20,
    });
    expect(await readImageSize(await image(20, 30).jpeg().toBuffer())).toEqual({
      width: 20,
      height: 30,
    });
  });

  test("EXIF 회전을 반영한 크기를 돌려준다", async () => {
    // orientation 6 = 90도 회전. 저장된 픽셀은 가로지만 화면에는 세로로 보인다.
    const rotated = await image(30, 20)
      .jpeg()
      .withMetadata({ orientation: 6 })
      .toBuffer();
    expect(await readImageSize(rotated)).toEqual({ width: 20, height: 30 });
  });

  test("이미지가 아니면 생성 실패로 바꾼다", async () => {
    await expect(readImageSize(Buffer.from("not an image"))).rejects.toThrow(
      GenerationFailedError,
    );
  });
});
