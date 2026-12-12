import { describe, expect, test } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import { cn, getRatio, getThumbnailUrl, parseAspectRatio } from "./utils";

describe("cn 디자인 토큰", () => {
  test("크기와 색을 함께 유지하면서 같은 종류의 값만 교체한다", () => {
    expect(cn("text-sm", "text-caption", "text-muted-foreground")).toBe(
      "text-caption text-muted-foreground",
    );
    expect(cn("text-primary text-micro", "text-xs")).toBe(
      "text-primary text-xs",
    );
    expect(cn("md:text-xl", "md:text-detail-title md:text-primary")).toBe(
      "md:text-detail-title md:text-primary",
    );
  });

  test.each([
    ["rounded-lg", "rounded-modal"],
    ["shadow-sm", "shadow-sidebar-outline"],
    ["leading-normal", "leading-hero"],
    ["tracking-wide", "tracking-eyebrow"],
    ["ml-0", "-ml-cell-inset"],
  ])("%s을 %s로 덮어쓴다", (base, token) => {
    expect(cn(base, token)).toBe(token);
  });
});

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
