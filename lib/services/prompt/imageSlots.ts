/**
 * 편집 지시문의 <imageN> 자리 표시. <image1>은 원본이고, 참고 이미지는 추가한 순서대로 <image2>부터다.
 * 편집 모델은 이 표시로 어느 이미지를 가리키는지 알고, 화면도 같은 번호를 보여 준다.
 *
 * 사용자는 "2번 이미지"처럼 말로 써도 된다. 말을 표시로 바꾸는 일은 편집 지시문 영어 변환
 * (translateEditInstruction)만 한다. 보정 LLM에도 맡겨 보았지만 "두 번째 참고 이미지"를 <image2>로,
 * "두 번째 사람"을 <image2>로 바꾸는 등 자주 틀렸고, 있는 번호로 틀리면 검사로 걸러지지 않는다.
 * 그래서 보정은 이미지를 가리키는 말을 말 그대로 옮기고 표시를 새로 넣지 않는다.
 */

/** 글에 나온 자리 표시 번호. 중복 없이 오름차순이다. */
export function imageSlotsOf(text: string): number[] {
  const slots = [...text.matchAll(/<image(\d+)>/g)].map((match) =>
    Number(match[1]),
  );
  return [...new Set(slots)].sort((a, b) => a - b);
}

/**
 * 보정 결과가 원문의 자리 표시를 그대로 가졌는지 본다. 빠지면 어느 이미지를 가리켰는지 잃고,
 * 새로 생기면 보정 LLM이 번호를 짐작한 것이라 믿을 수 없다(위 설명). 아니면 보정 결과를 버린다.
 */
export function keepsImageSlots(original: string, rewritten: string): boolean {
  const before = imageSlotsOf(original);
  const after = imageSlotsOf(rewritten);
  return (
    before.length === after.length &&
    before.every((slot, index) => slot === after[index])
  );
}

/**
 * 영어 변환 결과의 자리 표시를 그대로 써도 되는지 본다. 아니면 변환 전 지시문을 쓴다.
 * - 원문의 자리 표시는 모두 남아야 한다.
 * - 새로 생긴 자리 표시는 실제로 있는 이미지만 가리켜야 한다. "2번 이미지"를 <image2>로 바꾼 것은 받고,
 *   없는 <image3>을 지어낸 것은 버린다. 원문의 번호는 접수할 때 참고 이미지 수와 맞춰 보았으므로 다시 보지 않는다.
 *
 * imageCount: 원본을 포함한 이미지 수(참고 이미지 수 + 1).
 */
export function hasValidImageSlots(
  original: string,
  rewritten: string,
  imageCount: number,
): boolean {
  const before = imageSlotsOf(original);
  const after = imageSlotsOf(rewritten);
  return (
    before.every((slot) => after.includes(slot)) &&
    after
      .filter((slot) => !before.includes(slot))
      .every((slot) => slot >= 1 && slot <= imageCount)
  );
}

// 서수의 앞말. 참고 이미지는 MAX_REFERENCE_IMAGES(3장)까지라 원본까지 넷이면 된다.
const KOREAN_ORDINALS = ["첫", "두", "세", "네"];
const ENGLISH_ORDINALS = ["first", "second", "third", "fourth"];

/** 이미지 하나를 부를 만한 이름들. "N번 이미지"는 원본부터 세고, "N번째 참고 이미지"는 참고 이미지만 센다. */
function namesOfSlot(slot: number): string {
  const names = [`"${slot}번 이미지"`, `"image ${slot}"`];
  if (KOREAN_ORDINALS[slot - 1]) {
    names.push(`"${KOREAN_ORDINALS[slot - 1]} 번째 이미지"`);
  }
  if (slot === 1) {
    names.push(`"원본"`, `"the original image"`);
  } else if (KOREAN_ORDINALS[slot - 2]) {
    names.push(
      `"${KOREAN_ORDINALS[slot - 2]} 번째 참고 이미지"`,
      `"the ${ENGLISH_ORDINALS[slot - 2]} reference image"`,
    );
  }
  return names.join(", ");
}

/**
 * 편집 지시문 영어 변환 LLM에 주는 자리 표시 규칙. Gemini·Ollama가 같은 규칙을 쓴다.
 * 이미지마다 부를 만한 이름을 적어 두어 "두 번째 참고 이미지"(참고 이미지만 셈)와 "2번 이미지"(원본부터 셈)를
 * 헷갈리지 않게 하고, 이미지 안의 사람·물건을 가리키는 순서("두 번째 사람")는 표시로 바꾸지 않게 한다.
 * 보정을 거친 지시문은 영어로 오므로 영어 이름도 적는다.
 */
export function imageSlotRule(imageCount: number): string {
  if (imageCount <= 1) {
    return "- There is only one input image, <image1>. Keep any <image1> placeholder exactly as written and never write <image2> or any other placeholder.";
  }
  const slots = Array.from({ length: imageCount }, (_, index) => index + 1)
    .map(
      (slot) =>
        `  <image${slot}> = ${slot === 1 ? "the original image being edited" : `reference image ${slot - 1}`} (${namesOfSlot(slot)})`,
    )
    .join("\n");
  return `- There are ${imageCount} input images:
${slots}
  Keep every <imageN> placeholder exactly as written. When the user refers to one of these images by a name in this list or by a similar number or position, write its placeholder from this list instead. Do this only for words that mean a whole input image, not for a person or object inside an image such as "두 번째 사람". Never write a placeholder above <image${imageCount}>.`;
}

/**
 * 편집 지시문 보정 LLM에 주는 자리 표시 규칙. 번호 매기기는 영어 변환이 하므로 표시를 새로 넣지 말고
 * 이미지를 가리키는 말은 말 그대로 영어로 옮기게 한다.
 */
export const KEEP_IMAGE_SLOTS_RULE =
  '- Keep every <imageN> placeholder exactly as written and never add a new one. If the user refers to an image by number or position without a placeholder, such as "2번 이미지" or "두 번째 참고 이미지", translate those words literally (for example "image 2" or "the second reference image").';
