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

  // 공통 UI(appearance.ts)는 --comp-* 변수 클래스를 쓴다. 화면의 className이 같은 속성만 덮어야 한다.
  test.each([
    ["font-(--comp-button-font-weight)", "font-semibold"],
    ["text-(length:--comp-button-font-size-md)", "text-caption"],
    ["text-(--comp-button-primary-fg)", "text-kakao-foreground"],
    ["leading-(--comp-button-leading-md)", "leading-tight"],
    ["h-(--comp-control-h-md)", "h-12"],
    ["rounded-(--comp-control-radius)", "rounded-modal"],
    ["shadow-(--comp-card-shadow)", "shadow-none"],
    ["gap-(--comp-card-gap)", "gap-4"],
  ])("공통 UI의 %s를 %s로 덮어쓴다", (base, override) => {
    expect(cn(base, override)).toBe(override);
  });

  test("변수 클래스의 크기와 색은 서로 지우지 않는다", () => {
    expect(cn("text-(length:--comp-button-font-size-md)", "text-primary")).toBe(
      "text-(length:--comp-button-font-size-md) text-primary",
    );
    expect(cn("text-(--comp-button-primary-fg)", "text-sm")).toBe(
      "text-(--comp-button-primary-fg) text-sm",
    );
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
