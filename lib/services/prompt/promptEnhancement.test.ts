import { describe, expect, test } from "vitest";
import { PROMPT_ENHANCE_MAX_LENGTH } from "@/constants/prompt.constants";
import {
  buildEditEnhanceInstruction,
  isSamePrompt,
  keepsImageSlots,
  parseEnhancedPrompt,
} from "./promptEnhancement";

describe("parseEnhancedPrompt", () => {
  test("JSON 응답에서 보정한 묘사를 앞뒤 공백 없이 꺼낸다", () => {
    expect(
      parseEnhancedPrompt('{"prompt":"  노을 진 바닷가의 고양이  "}'),
    ).toBe("노을 진 바닷가의 고양이");
  });

  test("JSON 앞뒤에 붙은 말은 무시한다", () => {
    expect(
      parseEnhancedPrompt('다듬었습니다.\n{"prompt":"비 내리는 골목"}\n끝'),
    ).toBe("비 내리는 골목");
  });

  test("JSON을 두 번 뱉으면 첫 객체를 쓴다", () => {
    expect(
      parseEnhancedPrompt('{"prompt":"첫 번째"}\n{"prompt":"두 번째"}'),
    ).toBe("첫 번째");
  });

  test("프롬프트 안의 중괄호는 그대로 둔다", () => {
    expect(parseEnhancedPrompt('{"prompt":"표지판에 {환영} 문구"}')).toBe(
      "표지판에 {환영} 문구",
    );
  });

  test.each([
    ["JSON이 없는 응답", "그냥 문장으로 답했습니다"],
    ["닫히지 않은 JSON(출력 한도에서 끊김)", '{"prompt":"길게 이어지다 끊긴'],
    ["prompt 필드가 없음", '{"result":"노을"}'],
    ["prompt가 문자열이 아님", '{"prompt":["노을"]}'],
    ["prompt가 비어 있음", '{"prompt":"   "}'],
    ["빈 응답", ""],
  ])("쓸 수 없는 응답이면 null이다: %s", (_, response) => {
    expect(parseEnhancedPrompt(response)).toBeNull();
  });

  test("상한을 넘는 결과는 받지 않는다", () => {
    const atLimit = "가".repeat(PROMPT_ENHANCE_MAX_LENGTH);
    expect(parseEnhancedPrompt(JSON.stringify({ prompt: atLimit }))).toBe(
      atLimit,
    );
    expect(
      parseEnhancedPrompt(JSON.stringify({ prompt: `${atLimit}가` })),
    ).toBeNull();
  });
});

describe("isSamePrompt", () => {
  test("공백만 다르면 같은 프롬프트다", () => {
    expect(isSamePrompt(" 노을 진  바닷가\n", "노을 진 바닷가")).toBe(true);
  });

  test("글자가 다르면 다른 프롬프트다", () => {
    expect(isSamePrompt("노을 진 바닷가", "노을 진 바닷가의 고양이")).toBe(
      false,
    );
  });
});

describe("keepsImageSlots", () => {
  test("자리 표시가 없는 생성 프롬프트는 그대로 통과한다", () => {
    expect(keepsImageSlots("노을 진 해변", "붉은 노을이 번지는 해변")).toBe(
      true,
    );
  });

  test("같은 자리 표시를 순서·횟수와 상관없이 모두 가지면 통과한다", () => {
    expect(
      keepsImageSlots(
        "<image1>에게 <image2>의 옷을 입혀줘",
        "<image2>의 재킷을 <image1>의 인물에게 입히고, <image1>의 자세는 그대로 둬",
      ),
    ).toBe(true);
  });

  test.each([
    ["자리 표시가 빠짐", "<image1>의 하늘을 노을로", "하늘을 노을로"],
    [
      "없던 번호가 생김",
      "<image1>의 하늘을 노을로",
      "<image1>의 하늘을 <image2>처럼",
    ],
    ["번호가 바뀜", "<image2>의 옷을 입혀줘", "<image3>의 옷을 입혀줘"],
  ])("%s이면 통과하지 못한다", (_, original, enhanced) => {
    expect(keepsImageSlots(original, enhanced)).toBe(false);
  });
});

describe("buildEditEnhanceInstruction", () => {
  test("칠한 영역 편집이면 그 영역에만 적용한다고 알린다", () => {
    const instruction = buildEditEnhanceInstruction("별무늬로 바꿔줘", true);
    expect(instruction).toContain("applies only to that region");
    expect(instruction).toContain("별무늬로 바꿔줘");
  });

  test("전체 편집이면 이미지 전체에 적용한다고 알린다", () => {
    const instruction = buildEditEnhanceInstruction("배경을 바다로", false);
    expect(instruction).toContain("applies to the whole image");
    expect(instruction).not.toContain("applies only to that region");
  });
});
