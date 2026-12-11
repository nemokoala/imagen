import { describe, expect, test } from "vitest";
import { serializeJsonLd } from "./jsonLd";

// 프롬프트·닉네임처럼 사용자가 넣은 문자열이 <script type="application/ld+json"> 안에 그대로 들어간다.
describe("serializeJsonLd", () => {
  const data = {
    "@type": "ImageObject",
    name: '</script><script>alert("x")</script>',
    description: "<!-- 주석 <b>굵게</b>",
    creator: { "@type": "Person", name: "</SCRIPT>닉네임" },
  };

  test("결과에 < 가 남지 않아 스크립트 블록을 닫을 수 없다", () => {
    const html = serializeJsonLd(data);

    expect(html).not.toContain("<");
    expect(html.toLowerCase()).not.toContain("</script");
  });

  test("JSON.parse하면 원래 값과 같다", () => {
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });

  test("< 가 없는 값은 JSON.stringify와 같다", () => {
    const plain = { name: "고양이 & 강아지 > 새", width: 1024 };

    expect(serializeJsonLd(plain)).toBe(JSON.stringify(plain));
  });
});
