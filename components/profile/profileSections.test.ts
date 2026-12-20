import { describe, expect, it } from "vitest";
import {
  resolveProfileSection,
  visibleProfileSections,
} from "./profileSections";

describe("visibleProfileSections", () => {
  it("본인 프로필에는 생성 요청·크레딧·설정까지 모두 놓는다", () => {
    expect(visibleProfileSections(true)).toEqual([
      "images",
      "comments",
      "jobs",
      "credits",
      "settings",
    ]);
  });

  it("남의 프로필에는 이미지와 댓글만 놓는다", () => {
    expect(visibleProfileSections(false)).toEqual(["images", "comments"]);
  });
});

describe("resolveProfileSection", () => {
  it("tab이 없으면 이미지를 연다", () => {
    expect(resolveProfileSection(null, true)).toBe("images");
  });

  it("본인 프로필은 요청한 항목을 그대로 연다", () => {
    expect(resolveProfileSection("comments", true)).toBe("comments");
    expect(resolveProfileSection("jobs", true)).toBe("jobs");
    expect(resolveProfileSection("credits", true)).toBe("credits");
    expect(resolveProfileSection("settings", true)).toBe("settings");
  });

  it("남의 프로필에서 본인 전용 항목을 가리키면 이미지로 돌린다", () => {
    expect(resolveProfileSection("jobs", false)).toBe("images");
    expect(resolveProfileSection("credits", false)).toBe("images");
    expect(resolveProfileSection("settings", false)).toBe("images");
  });

  it("남의 프로필에서도 댓글은 연다", () => {
    expect(resolveProfileSection("comments", false)).toBe("comments");
  });

  it("모르는 값이면 빈 화면 대신 이미지를 연다", () => {
    expect(resolveProfileSection("unknown", true)).toBe("images");
    expect(resolveProfileSection("", true)).toBe("images");
  });
});
