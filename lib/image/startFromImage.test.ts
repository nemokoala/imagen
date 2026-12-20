import { describe, expect, test } from "vitest";
import { ImageRatio } from "@/types/image.interfaces";
import { Model } from "@/types/model.interfaces";
import {
  canEditImage,
  isRemixable,
  isUsableEditSource,
  parseStartFromImage,
  resolveRemixForm,
} from "./startFromImage";

const generated = {
  prompt: "노을 진 바닷가의 등대",
  model: Model.Z_IMAGE as string,
  ratio: ImageRatio.RATIO_16_9,
  editData: null as string | null,
  categories: [
    { id: 1, name: "풍경", slug: "landscape" },
    { id: 2, name: "바다", slug: "sea" },
  ],
};

const allSelectable = () => true;

describe("isRemixable", () => {
  test("생성 이미지는 다시 만들 수 있다", () => {
    expect(isRemixable(generated)).toBe(true);
  });

  test.each(["Qwen-Image-2.1-Edit", "nano-banana-edit"])(
    "편집 결과(%s)는 프롬프트가 편집 지시문이라 뺀다",
    (model) => {
      expect(
        isRemixable({
          ...generated,
          model,
          prompt: "<image1>의 하늘을 밤으로",
        }),
      ).toBe(false);
    },
  );

  test("예전 편집기가 남긴 편집 결과(editData)는 뺀다", () => {
    expect(isRemixable({ ...generated, editData: "{}" })).toBe(false);
  });

  test("프롬프트가 비었거나 공백뿐이면 채울 것이 없어 뺀다", () => {
    expect(isRemixable({ ...generated, prompt: "" })).toBe(false);
    expect(isRemixable({ ...generated, prompt: "  \n" })).toBe(false);
  });

  test("지금 목록에 없는 예전 모델 이름이어도 생성 이미지면 다시 만들 수 있다", () => {
    expect(isRemixable({ ...generated, model: "zimage" })).toBe(true);
  });
});

describe("resolveRemixForm", () => {
  test("원문 프롬프트·비율·카테고리·모델을 채운다", () => {
    expect(resolveRemixForm(generated, allSelectable)).toEqual({
      prompt: "노을 진 바닷가의 등대",
      ratio: ImageRatio.RATIO_16_9,
      categorySlugs: ["landscape", "sea"],
      model: Model.Z_IMAGE,
    });
  });

  test("원래 모델을 지금 고를 수 없으면(관리자가 끔) 모델만 비우고 나머지는 채운다", () => {
    const form = resolveRemixForm(
      generated,
      (model) => model !== Model.Z_IMAGE,
    );
    expect(form?.model).toBeNull();
    expect(form?.prompt).toBe("노을 진 바닷가의 등대");
    expect(form?.ratio).toBe(ImageRatio.RATIO_16_9);
  });

  test("지금 목록에 없는 예전 모델 이름이면 모델만 비운다", () => {
    const form = resolveRemixForm(
      { ...generated, model: "zimage" },
      allSelectable,
    );
    expect(form?.model).toBeNull();
    expect(form?.prompt).toBe("노을 진 바닷가의 등대");
  });

  test("객체 기본 속성 이름 같은 모델 값도 알려진 모델로 보지 않는다", () => {
    expect(
      resolveRemixForm({ ...generated, model: "constructor" }, allSelectable)
        ?.model,
    ).toBeNull();
  });

  test("편집 결과는 채우지 않는다", () => {
    expect(
      resolveRemixForm(
        { ...generated, model: "nano-banana-edit" },
        allSelectable,
      ),
    ).toBeNull();
  });

  test("카테고리가 없으면 빈 목록이다", () => {
    expect(
      resolveRemixForm({ ...generated, categories: [] }, allSelectable)
        ?.categorySlugs,
    ).toEqual([]);
  });
});

describe("parseStartFromImage", () => {
  test("remix 번호를 읽는다", () => {
    expect(parseStartFromImage("?remix=42")).toEqual({
      kind: "remix",
      imageId: 42,
    });
  });

  test("edit 번호를 읽는다", () => {
    expect(parseStartFromImage("?edit=7")).toEqual({
      kind: "edit",
      imageId: 7,
    });
  });

  test("둘 다 있으면 한 가지만 하도록 remix를 쓴다", () => {
    expect(parseStartFromImage("?edit=7&remix=42")).toEqual({
      kind: "remix",
      imageId: 42,
    });
  });

  test("remix 값이 이미지 번호가 아니면 edit을 본다", () => {
    expect(parseStartFromImage("?remix=abc&edit=7")).toEqual({
      kind: "edit",
      imageId: 7,
    });
  });

  test("다른 파라미터만 있으면 null", () => {
    expect(parseStartFromImage("")).toBeNull();
    expect(parseStartFromImage("?categories=sea")).toBeNull();
  });

  test.each(["", "0", "-3", "1.5", "abc", "12abc", " 7", "1e3", "007"])(
    "이미지 번호가 아닌 값(%j)은 null",
    (value) => {
      expect(
        parseStartFromImage(`?remix=${encodeURIComponent(value)}`),
      ).toBeNull();
      expect(
        parseStartFromImage(`?edit=${encodeURIComponent(value)}`),
      ).toBeNull();
    },
  );

  test("안전한 정수 범위를 넘으면 null", () => {
    expect(parseStartFromImage("?edit=9007199254740993")).toBeNull();
  });
});

describe("canEditImage", () => {
  test("이 서버에 저장한 이미지는 편집 원본으로 쓸 수 있다", () => {
    expect(canEditImage({ imageUrl: "/api/uploads/images/1/a.png" })).toBe(
      true,
    );
  });

  test("다른 곳에 있는 이미지는 브라우저가 받지 못할 수 있어 뺀다", () => {
    expect(
      canEditImage({ imageUrl: "https://example.com/images/1/a.png" }),
    ).toBe(false);
  });
});

describe("isUsableEditSource", () => {
  const MB = 1024 * 1024;

  test.each(["image/png", "image/jpeg", "image/webp"])(
    "편집이 받는 형식(%s)이면 쓴다",
    (type) => {
      expect(isUsableEditSource({ type, size: 2 * MB })).toBe(true);
    },
  );

  test("편집이 받지 않는 형식은 뺀다", () => {
    expect(isUsableEditSource({ type: "image/gif", size: MB })).toBe(false);
    expect(isUsableEditSource({ type: "text/html", size: MB })).toBe(false);
  });

  test("10MB까지는 쓰고 넘으면 뺀다", () => {
    expect(isUsableEditSource({ type: "image/png", size: 10 * MB })).toBe(true);
    expect(isUsableEditSource({ type: "image/png", size: 10 * MB + 1 })).toBe(
      false,
    );
  });

  test("빈 파일은 뺀다", () => {
    expect(isUsableEditSource({ type: "image/png", size: 0 })).toBe(false);
  });
});
