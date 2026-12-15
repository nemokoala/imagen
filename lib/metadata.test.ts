import { describe, expect, it } from "vitest";
import { createMetadata } from "@/lib/metadata";

describe("createMetadata", () => {
  it("Google Search Console 인증 코드를 둘 다 실는다", () => {
    const metadata = createMetadata({
      locale: "ko",
      description: "테스트",
    });

    expect(metadata.verification?.google).toEqual([
      "U3jI9Lgs_ByKDr7UWJIUXbz0mufu5hgEOZdmC6Oz2LA",
      "_KZv4u6U8TUignzgqAH9gG-mlCA9gTPv0L8doPOQ59I",
    ]);
  });
});
