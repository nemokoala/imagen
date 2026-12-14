import { describe, expect, test } from "vitest";
import { Model } from "@/types/model.interfaces";
import { MAX_REFERENCE_IMAGES } from "@/constants/model.constants";
import { editRequestService } from "./editRequestService";

const png = (bytes = 8) =>
  new File([new Uint8Array(bytes)], "a.png", { type: "image/png" });

describe("parseModel", () => {
  test.each([null, ""])("값이 없으면(%j) 예전처럼 Qwen으로 받는다", (value) => {
    expect(editRequestService.parseModel(value)).toBe(Model.QWEN_IMAGE_21);
  });

  test.each([Model.QWEN_IMAGE_21, Model.NANO_BANANA])(
    "%s는 받는다",
    (model) => {
      expect(editRequestService.parseModel(model)).toBe(model);
    },
  );

  test.each([Model.DALL_E_3, Model.Z_IMAGE, "nano-banana-edit", "아무거나"])(
    "편집할 수 없는 모델(%s)은 400",
    (value) => {
      expect(() => editRequestService.parseModel(value)).toThrow(
        expect.objectContaining({
          statusCode: 400,
          code: "UNSUPPORTED_EDIT_MODEL",
        }),
      );
    },
  );

  test("파일이 오면 400", () => {
    expect(() => editRequestService.parseModel(png())).toThrow(
      expect.objectContaining({ code: "UNSUPPORTED_EDIT_MODEL" }),
    );
  });
});

describe("assertMaskAllowed", () => {
  test("Nano Banana에 mask 필드가 있으면 400", () => {
    expect(() =>
      editRequestService.assertMaskAllowed(Model.NANO_BANANA, png()),
    ).toThrow(
      expect.objectContaining({ statusCode: 400, code: "MASK_NOT_SUPPORTED" }),
    );
  });

  test("파일이 아니어도 필드가 있기만 하면 Nano Banana는 거절한다", () => {
    expect(() =>
      editRequestService.assertMaskAllowed(Model.NANO_BANANA, ""),
    ).toThrow(expect.objectContaining({ code: "MASK_NOT_SUPPORTED" }));
  });

  test("Nano Banana도 mask가 없으면 통과한다", () => {
    expect(() =>
      editRequestService.assertMaskAllowed(Model.NANO_BANANA, null),
    ).not.toThrow();
  });

  test("Qwen은 mask를 받는다", () => {
    expect(() =>
      editRequestService.assertMaskAllowed(Model.QWEN_IMAGE_21, png()),
    ).not.toThrow();
  });
});

describe("assertImageSlots", () => {
  test("참고 이미지 수를 넘는 자리 표시는 400", () => {
    expect(() =>
      editRequestService.assertImageSlots("<image1>에 <image3>의 옷", 1),
    ).toThrow(
      expect.objectContaining({
        code: "MISSING_REFERENCE_IMAGE",
        message: expect.stringContaining("<image3>"),
      }),
    );
  });

  test("있는 이미지만 가리키면 통과한다", () => {
    expect(() =>
      editRequestService.assertImageSlots("<image1>에 <image2>의 옷", 1),
    ).not.toThrow();
    expect(() =>
      editRequestService.assertImageSlots("배경을 바꿔줘", 0),
    ).not.toThrow();
  });
});

describe("assertReferenceCount", () => {
  test(`참고 이미지는 ${MAX_REFERENCE_IMAGES}장까지`, () => {
    expect(() =>
      editRequestService.assertReferenceCount(MAX_REFERENCE_IMAGES),
    ).not.toThrow();
    expect(() =>
      editRequestService.assertReferenceCount(MAX_REFERENCE_IMAGES + 1),
    ).toThrow(expect.objectContaining({ code: "TOO_MANY_REFERENCES" }));
  });
});

describe("readImage", () => {
  test("선택 필드가 없으면 undefined", async () => {
    await expect(
      editRequestService.readImage(null, false),
    ).resolves.toBeUndefined();
  });

  test("필수 필드가 없으면 400", async () => {
    await expect(
      editRequestService.readImage(null, true),
    ).rejects.toMatchObject({ code: "IMAGE_REQUIRED" });
  });

  test("허용하지 않는 형식은 400", async () => {
    const gif = new File([new Uint8Array(8)], "a.gif", { type: "image/gif" });
    await expect(editRequestService.readImage(gif, true)).rejects.toMatchObject(
      { code: "INVALID_IMAGE_TYPE" },
    );
  });

  test("10MB를 넘으면 400", async () => {
    await expect(
      editRequestService.readImage(png(10 * 1024 * 1024 + 1), true),
    ).rejects.toMatchObject({ code: "IMAGE_TOO_LARGE" });
  });

  test("내용과 형식을 돌려준다", async () => {
    const upload = await editRequestService.readImage(png(4), true);
    expect(upload?.mimeType).toBe("image/png");
    expect(upload?.data.length).toBe(4);
  });
});
