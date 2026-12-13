import { describe, expect, test } from "vitest";
import {
  hasValidImageSlots,
  imageSlotRule,
  imageSlotsOf,
  keepsImageSlots,
} from "./imageSlots";

describe("imageSlotsOf", () => {
  test("자리 표시 번호를 중복 없이 오름차순으로 꺼낸다", () => {
    expect(
      imageSlotsOf("<image10>와 <image2>, 다시 <image2>와 <image1>"),
    ).toEqual([1, 2, 10]);
  });

  test("자리 표시가 없으면 빈 배열이다", () => {
    expect(imageSlotsOf("2번 이미지의 옷을 입혀줘")).toEqual([]);
  });
});

describe("hasValidImageSlots", () => {
  test("자리 표시가 없는 지시문은 그대로 통과한다", () => {
    expect(hasValidImageSlots("배경을 바다로", "Change the sky", 1)).toBe(true);
  });

  test("원문의 자리 표시를 순서·횟수와 상관없이 모두 가지면 통과한다", () => {
    expect(
      hasValidImageSlots(
        "<image1>에게 <image2>의 옷을 입혀줘",
        "Dress the person in <image1> with the jacket from <image2>, keep <image1>'s pose",
        2,
      ),
    ).toBe(true);
  });

  test("말로 쓴 이미지 번호를 있는 이미지의 자리 표시로 바꾸면 통과한다", () => {
    expect(
      hasValidImageSlots(
        "1번 이미지 인물에게 2번 이미지의 옷을 입혀줘",
        "Dress the person in <image1> with the clothes from <image2>.",
        2,
      ),
    ).toBe(true);
  });

  test.each([
    [
      "원문의 자리 표시가 빠짐",
      "<image2>의 옷을 입혀줘",
      "Dress the person in the clothes.",
      2,
    ],
    [
      "없는 이미지를 가리키는 자리 표시가 생김",
      "2번 이미지의 옷을 입혀줘",
      "Use the clothes from <image3>.",
      2,
    ],
    [
      "참고 이미지가 없는데 <image2>가 생김",
      "하늘을 노을로",
      "Make the sky like <image2>.",
      1,
    ],
    ["<image0>이 생김", "하늘을 노을로", "Make <image0> a sunset.", 1],
    [
      "번호가 바뀜",
      "<image2>의 옷을 입혀줘",
      "Use the clothes from <image3>.",
      3,
    ],
  ])("%s이면 통과하지 못한다", (_, original, rewritten, imageCount) => {
    expect(hasValidImageSlots(original, rewritten, imageCount)).toBe(false);
  });

  test("원문에 있던 번호는 접수 때 확인했으므로 다시 보지 않는다", () => {
    expect(hasValidImageSlots("<image0>을 밝게", "Brighten <image0>.", 1)).toBe(
      true,
    );
  });
});

describe("imageSlotRule", () => {
  test("참고 이미지가 없으면 다른 자리 표시를 쓰지 말라고 한다", () => {
    const rule = imageSlotRule(1);
    expect(rule).toContain("only one input image, <image1>");
    expect(rule).toContain("never write <image2>");
  });

  test("참고 이미지가 있으면 이미지마다 부를 만한 이름과 가장 큰 번호를 알려 준다", () => {
    const rule = imageSlotRule(3);
    expect(rule).toContain(
      '<image1> = the original image being edited ("1번 이미지", "image 1", "첫 번째 이미지", "원본", "the original image")',
    );
    // "N번 이미지"는 원본부터 세고, "N번째 참고 이미지"는 참고 이미지만 센다.
    expect(rule).toContain(
      '<image3> = reference image 2 ("3번 이미지", "image 3", "세 번째 이미지", "두 번째 참고 이미지", "the second reference image")',
    );
    expect(rule).toContain("Never write a placeholder above <image3>");
  });
});

describe("keepsImageSlots", () => {
  test("원문의 자리 표시를 순서·횟수와 상관없이 모두 가지면 통과한다", () => {
    expect(
      keepsImageSlots(
        "<image1>에게 <image2>의 옷을 입혀줘",
        "Dress <image1> in the jacket from <image2>, keep <image1>'s pose",
      ),
    ).toBe(true);
  });

  test("말로 쓴 이미지 번호를 말로 옮긴 결과는 통과한다", () => {
    expect(
      keepsImageSlots(
        "2번 이미지의 옷을 입혀줘",
        "Use the clothes from image 2.",
      ),
    ).toBe(true);
  });

  test.each([
    ["자리 표시가 빠짐", "<image1>의 하늘을 노을로", "Make the sky a sunset."],
    [
      "있는 이미지라도 자리 표시가 새로 생김",
      "두 번째 참고 이미지의 옷을 입혀줘",
      "Use the clothes from <image2>.",
    ],
  ])("%s이면 통과하지 못한다", (_, original, rewritten) => {
    expect(keepsImageSlots(original, rewritten)).toBe(false);
  });
});
