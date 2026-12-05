import { describe, expect, test } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import { getRatio, getThumbnailUrl, parseAspectRatio } from "./utils";

describe("parseAspectRatio", () => {
  test.each([
    ["864x1216", 864 / 1216],
    ["1024×1024", 1],
    ["1376 X 768", 1376 / 768],
  ])("%s", (size, expected) => {
    expect(parseAspectRatio(size)).toBeCloseTo(expected);
  });

  test.each([null, undefined, "", "abc", "0x1024", "1024x0"])(
    "읽지 못하는 값 %o는 fallback을 돌려준다",
    (size) => {
      expect(parseAspectRatio(size)).toBe(1);
      expect(parseAspectRatio(size, 16 / 9)).toBe(16 / 9);
    },
  );
});

describe("getThumbnailUrl", () => {
  test("로컬에 저장한 생성 이미지만 썸네일이 있다", () => {
    expect(getThumbnailUrl("/api/uploads/images/1/a.png")).toBe(
      "/api/uploads/images/1/a.png.thumb.webp",
    );
    expect(getThumbnailUrl("/api/uploads/profiles/1/a.png")).toBeNull();
    expect(getThumbnailUrl("https://example.com/a.png")).toBeNull();
  });
});

describe("getRatio", () => {
  test("비율에 맞는 틀 클래스를 돌려준다", () => {
    expect(getRatio(ImageRatio.RATIO_1_1)).toBe("aspect-square");
    expect(getRatio(ImageRatio.RATIO_9_16)).toBe("aspect-[9/16]");
    expect(getRatio(ImageRatio.RATIO_16_9)).toBe("aspect-[16/9]");
  });
});
