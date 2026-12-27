import { describe, expect, it } from "vitest";
import {
  findProfileSection,
  isPreviousProfileMenu,
  resolveProfileSection,
  visibleProfileSections,
} from "./profileSections";

describe("visibleProfileSections", () => {
  it("본인 프로필에는 알림·생성 요청·크레딧·설정까지 모두 놓는다", () => {
    expect(visibleProfileSections(true)).toEqual([
      "images",
      "comments",
      "notifications",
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
    expect(resolveProfileSection("notifications", true)).toBe("notifications");
    expect(resolveProfileSection("jobs", true)).toBe("jobs");
    expect(resolveProfileSection("credits", true)).toBe("credits");
    expect(resolveProfileSection("settings", true)).toBe("settings");
  });

  it("남의 프로필에서 본인 전용 항목을 가리키면 이미지로 돌린다", () => {
    expect(resolveProfileSection("notifications", false)).toBe("images");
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

describe("findProfileSection", () => {
  it("보여 줄 수 있는 항목이면 그대로 돌려준다", () => {
    expect(findProfileSection("images", true)).toBe("images");
    expect(findProfileSection("settings", true)).toBe("settings");
    expect(findProfileSection("comments", false)).toBe("comments");
  });

  it("가리키는 항목이 없으면 null이라 좁은 화면이 메뉴 목록을 보인다", () => {
    expect(findProfileSection(null, true)).toBeNull();
    expect(findProfileSection("", true)).toBeNull();
    expect(findProfileSection("unknown", true)).toBeNull();
    expect(findProfileSection("settings", false)).toBeNull();
  });
});

describe("isPreviousProfileMenu", () => {
  const settings = "https://example.test/ko/profile?tab=settings";

  it("바로 전 기록이 같은 프로필의 메뉴 목록이면 뒤로 간다", () => {
    expect(
      isPreviousProfileMenu("https://example.test/ko/profile", settings),
    ).toBe(true);
    // 모르는 tab 값도 메뉴 목록으로 보인다.
    expect(
      isPreviousProfileMenu("https://example.test/ko/profile?tab=x", settings),
    ).toBe(true);
  });

  it("전 기록이 없거나 알 수 없으면 뒤로 가지 않는다", () => {
    expect(isPreviousProfileMenu(undefined, settings)).toBe(false);
    expect(isPreviousProfileMenu(null, settings)).toBe(false);
  });

  it("다른 페이지·다른 항목·다른 언어·다른 사이트에서 왔으면 뒤로 가지 않는다", () => {
    for (const previous of [
      "https://example.test/ko/generate",
      "https://example.test/ko/profile/12",
      "https://example.test/ko/profile?tab=jobs",
      "https://example.test/en/profile",
      "https://other.test/ko/profile",
    ]) {
      expect(isPreviousProfileMenu(previous, settings)).toBe(false);
    }
  });
});
