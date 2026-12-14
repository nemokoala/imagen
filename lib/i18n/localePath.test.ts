import { describe, expect, test } from "vitest";
import { splitLocalePath } from "./localePath";

describe("splitLocalePath", () => {
  test.each([
    ["/ko", "ko", "/ko", "/"],
    ["/ko/", "ko", "/ko", "/"],
    ["/ko/explore", "ko", "/ko", "/explore"],
    ["/en", "en", "/en", "/"],
    ["/en/profile", "en", "/en", "/profile"],
    ["/en/auth/login", "en", "/en", "/auth/login"],
  ])("%s → %s %s %s", (path, locale, prefix, pathname) => {
    expect(splitLocalePath(path)).toEqual({ locale, prefix, pathname });
  });

  // 접두사가 없거나, 언어 이름으로 시작하지만 다른 경로면 언어가 없다.
  test.each(["/", "/explore", "/english", "/korea/x", "/de/explore"])(
    "%s → null",
    (path) => {
      expect(splitLocalePath(path)).toBeNull();
    },
  );
});
