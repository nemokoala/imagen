import { describe, expect, test } from "vitest";
import { stripUrlQueryFromSpan } from "./stripUrlQuery";

type Span = Parameters<typeof stripUrlQueryFromSpan>[0];

const spanWith = (attributes: Record<string, unknown>): Span => ({
  trace_id: "t",
  span_id: "s",
  name: "POST /api/auth/login",
  start_timestamp: 0,
  status: "ok",
  is_segment: true,
  attributes,
});

describe("stripUrlQueryFromSpan", () => {
  // Next가 직접 만드는 요청 span의 http.target에는 dataCollection.urlQueryParams가 적용되지 않는다.
  test("http.target의 쿼리를 지운다", () => {
    const span = stripUrlQueryFromSpan(
      spanWith({ "http.target": "/auth/kakao/callback?code=SECRET" }),
    );

    expect(span.attributes["http.target"]).toBe("/auth/kakao/callback");
  });

  test.each(["http.url", "url.full", "http.target"])(
    "{ value, type } 모양의 %s도 지운다",
    (key) => {
      const span = stripUrlQueryFromSpan(
        spanWith({
          [key]: { value: "https://a.test/p?token=SECRET", type: "string" },
        }),
      );

      expect(span.attributes[key]).toEqual({
        value: "https://a.test/p",
        type: "string",
      });
    },
  );

  test("쿼리만 담는 url.query는 뺀다", () => {
    const span = stripUrlQueryFromSpan(
      spanWith({ "url.query": "code=SECRET" }),
    );

    expect(span.attributes).not.toHaveProperty("url.query");
  });

  test("쿼리가 없는 주소는 그대로 둔다", () => {
    const span = stripUrlQueryFromSpan(
      spanWith({ "http.target": "/api/images" }),
    );

    expect(span.attributes["http.target"]).toBe("/api/images");
  });

  // DB 쿼리의 ? 자리표시자를 자르면 트레이스에서 어떤 쿼리인지 알 수 없게 된다.
  test("주소가 아닌 속성과 span 이름은 ?가 있어도 건드리지 않는다", () => {
    const span = stripUrlQueryFromSpan({
      ...spanWith({ "db.query.text": "SELECT * FROM User WHERE id = ?" }),
      name: "SELECT User WHERE id = ?",
    });

    expect(span.attributes["db.query.text"]).toBe(
      "SELECT * FROM User WHERE id = ?",
    );
    expect(span.name).toBe("SELECT User WHERE id = ?");
  });
});
