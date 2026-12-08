import { describe, expect, test } from "vitest";
import { parseListOriginImageId, resolveBackTarget } from "./backToList";

describe("resolveBackTarget", () => {
  test("목록에서 들어와 그 이미지(또는 이웃으로 옮긴 이미지)를 보고 있으면 뒤로 간다", () => {
    expect(
      resolveBackTarget({
        listOriginImageId: 42,
        currentImageId: 42,
        canGoBack: true,
      }),
    ).toBe("back");
  });

  test("Navigation API가 없는 브라우저도 기록이 맞으면 뒤로 간다", () => {
    expect(
      resolveBackTarget({
        listOriginImageId: 42,
        currentImageId: 42,
        canGoBack: undefined,
      }),
    ).toBe("back");
  });

  test("다른 길(생성 페이지·로그인·알림)로 다른 이미지에 들어왔으면 기본 목록으로 보낸다", () => {
    // 목록에서 42를 본 뒤 알림을 눌러 50으로 왔다. 뒤로 가면 목록이 아니라 42다.
    expect(
      resolveBackTarget({
        listOriginImageId: 42,
        currentImageId: 50,
        canGoBack: true,
      }),
    ).toBe("fallback");
  });

  test("목록에서 들어온 기록이 없으면 기본 목록으로 보낸다", () => {
    expect(
      resolveBackTarget({
        listOriginImageId: null,
        currentImageId: 42,
        canGoBack: true,
      }),
    ).toBe("fallback");
    // 공유 링크로 새 탭에서 바로 연 경우(Navigation API 없음)
    expect(
      resolveBackTarget({
        listOriginImageId: null,
        currentImageId: 42,
        canGoBack: undefined,
      }),
    ).toBe("fallback");
  });

  test("이 사이트 안에 돌아갈 기록이 없으면 저장소 기록이 맞아도 기본 목록으로 보낸다", () => {
    // 목록에서 새 탭으로 열면 탭 저장소가 복사되어 기록이 맞아 보인다
    expect(
      resolveBackTarget({
        listOriginImageId: 42,
        currentImageId: 42,
        canGoBack: false,
      }),
    ).toBe("fallback");
  });
});

describe("parseListOriginImageId", () => {
  test("정수 문자열이면 번호로 읽는다", () => {
    expect(parseListOriginImageId("7")).toBe(7);
    expect(parseListOriginImageId("503")).toBe(503);
  });

  test("값이 없거나 정수가 아니면 없는 것으로 본다", () => {
    expect(parseListOriginImageId(null)).toBeNull();
    expect(parseListOriginImageId("")).toBeNull();
    expect(parseListOriginImageId("abc")).toBeNull();
    expect(parseListOriginImageId("7.5")).toBeNull();
    expect(parseListOriginImageId("-1")).toBeNull();
    expect(parseListOriginImageId('{"imageId":7}')).toBeNull();
    expect(parseListOriginImageId("99999999999999999999")).toBeNull();
  });
});
