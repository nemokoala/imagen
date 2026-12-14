import { describe, expect, test } from "vitest";
import { splitLocalePath } from "./localePath";

describe("splitLocalePath", () => {
  test.each([
    ["/", "ko", "", "/"],
    ["/explore", "ko", "", "/explore"],
    ["/en", "en", "/en", "/"],
    ["/en/", "en", "/en", "/"],
    ["/en/profile", "en", "/en", "/profile"],
    ["/en/auth/login", "en", "/en", "/auth/login"],
    // 접두사처럼 시작하지만 다른 경로
    ["/english", "ko", "", "/english"],
    ["/ko/explore", "ko", "", "/ko/explore"],
  ])("%s → %s %s %s", (path, locale, prefix, pathname) => {
    expect(splitLocalePath(path)).toEqual({ locale, prefix, pathname });
  });
});
