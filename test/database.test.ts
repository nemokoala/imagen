import { describe, expect, test } from "vitest";
import { assertTestDatabaseUrl } from "./database";

// 이 가드가 뚫리면 테스트 초기화(migrate reset)가 실제 DB를 지운다.
describe("assertTestDatabaseUrl", () => {
  test("이 PC의 _test·_e2e DB는 통과한다", () => {
    expect(() =>
      assertTestDatabaseUrl("mysql://u:p@127.0.0.1:3306/imagen_test"),
    ).not.toThrow();
    expect(() =>
      assertTestDatabaseUrl("mysql://u:p@localhost:3306/imagen_e2e"),
    ).not.toThrow();
  });

  test("실제 개발 DB 이름은 거부한다", () => {
    expect(() =>
      assertTestDatabaseUrl("mysql://u:p@127.0.0.1:3306/imagen"),
    ).toThrow('"imagen"');
  });

  test("다른 서버의 DB는 이름이 맞아도 거부한다", () => {
    expect(() =>
      assertTestDatabaseUrl("mysql://u:p@db.example.com:3306/imagen_test"),
    ).toThrow("db.example.com");
  });

  test("빈 주소는 거부한다", () => {
    expect(() => assertTestDatabaseUrl(undefined)).toThrow();
    expect(() => assertTestDatabaseUrl("")).toThrow();
  });

  test("오류 메시지에 비밀번호를 넣지 않는다", () => {
    expect(() =>
      assertTestDatabaseUrl("mysql://u:secret-pass@127.0.0.1:3306/imagen"),
    ).toThrow(
      expect.objectContaining({
        message: expect.not.stringContaining("secret-pass"),
      }),
    );
  });
});
