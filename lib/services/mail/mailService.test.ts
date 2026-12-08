import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { mailService } from "./mailService";

const sendMail = vi.fn();
vi.mock("nodemailer", () => ({
  default: { createTransport: vi.fn(() => ({ sendMail })) },
}));

const RECIPIENT = "user.name+tag@example.com";

// nodemailer가 수신 거절(RCPT TO)로 던지는 오류와 같은 모양. SMTP 응답을 메시지에 이어 붙이고,
// 거절된 주소 목록(rejected)과 응답 원문(response)도 속성으로 단다.
const smtpRejection = () =>
  Object.assign(
    new Error(
      `Can't send mail - all recipients were rejected: 553 5.1.3 The recipient address <${RECIPIENT}> is not a valid RFC 5321 address`,
    ),
    {
      code: "EENVELOPE",
      responseCode: 553,
      command: "RCPT TO",
      response: `553 5.1.3 The recipient address <${RECIPIENT}> is not a valid RFC 5321 address`,
      rejected: [RECIPIENT],
    },
  );

const send = () =>
  mailService.sendVerificationEmail({
    to: RECIPIENT,
    nickname: "닉네임",
    verificationUrl: "https://example.test/verify?token=t",
  });

beforeEach(() => {
  vi.stubEnv("MAIL_HOST", "smtp.example.test");
  vi.stubEnv("MAIL_USER", "sender@example.test");
  vi.stubEnv("MAIL_PASSWORD", "secret");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  sendMail.mockReset();
});

// 5xx ApiError는 원래 오류(cause)까지 Sentry로 가고, console.error의 인자도 Sentry breadcrumb로 간다.
// SMTP 거절 응답에는 받는 사람 주소가 들어 있으므로 둘 다 주소를 지운 오류로 남긴다.
describe("메일 전송 실패", () => {
  test("받는 사람 주소를 지운 원래 오류를 cause로 담는다", async () => {
    sendMail.mockRejectedValue(smtpRejection());

    const error = await send().catch((e) => e);

    expect(error).toMatchObject({ statusCode: 500, code: "MAIL_SEND_FAILED" });
    expect(error.cause).toBeInstanceOf(Error);
    expect(error.cause.message).toContain("553 5.1.3");
    expect(JSON.stringify(error.cause)).not.toContain(RECIPIENT);
    expect(error.cause.message).not.toContain(RECIPIENT);
    expect(error.cause.stack).not.toContain(RECIPIENT);
  });

  test("서버 로그(Sentry breadcrumb)에도 주소를 남기지 않는다", async () => {
    sendMail.mockRejectedValue(smtpRejection());

    await send().catch(() => {});

    const logged = vi.mocked(console.error).mock.calls.flat();
    expect(logged.length).toBeGreaterThan(0);
    for (const arg of logged) {
      const text =
        arg instanceof Error
          ? `${arg.message} ${arg.stack} ${JSON.stringify(arg)}`
          : String(arg);
      expect(text).not.toContain(RECIPIENT);
    }
  });

  test("Error가 아닌 값이 던져져도 500 ApiError로 바꾼다", async () => {
    sendMail.mockRejectedValue("connection closed");

    await expect(send()).rejects.toMatchObject({
      statusCode: 500,
      code: "MAIL_SEND_FAILED",
    });
  });
});
