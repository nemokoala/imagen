import { describe, expect, test } from "vitest";
import { isIgnoredOutgoingRequest } from "./outgoingRequests";

describe("isIgnoredOutgoingRequest", () => {
  test("Discord 웹훅은 토큰이 경로에 있어 계측에서 뺀다", () => {
    expect(
      isIgnoredOutgoingRequest("https://discord.com/api/webhooks/123/TOKEN"),
    ).toBe(true);
  });

  test("다른 외부 호출은 계측한다", () => {
    expect(
      isIgnoredOutgoingRequest(
        "https://generativelanguage.googleapis.com/v1beta/models/x:generateContent",
      ),
    ).toBe(false);
  });
});
