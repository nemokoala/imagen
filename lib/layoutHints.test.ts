import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LAYOUT_HINT_SCRIPT,
  imageJobQueueHint,
  restoreLayoutHints,
  saveLayoutHint,
} from "./layoutHints";

/** 새로 연 페이지. <html>은 비어 있고 localStorage는 이어진다. */
const openPage = () => {
  const dataset: Record<string, string> = {};
  vi.stubGlobal("document", { documentElement: { dataset } });
  return dataset;
};

// 루트 레이아웃의 인라인 스크립트를 브라우저처럼 전역에서 실행한다.
const runScript = () => new Function(LAYOUT_HINT_SCRIPT)();

describe("imageJobQueueHint", () => {
  it("요청이 없으면 접힘 여부와 상관없이 자리를 비우지 않는다", () => {
    expect(imageJobQueueHint(0, false)).toBeNull();
    expect(imageJobQueueHint(0, true)).toBeNull();
  });

  it("요청이 있으면 펼침·접힘을 기억한다", () => {
    expect(imageJobQueueHint(1, false)).toBe("open");
    expect(imageJobQueueHint(3, true)).toBe("collapsed");
  });
});

describe("레이아웃 힌트", () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    });
    openPage();
  });

  afterEach(() => vi.unstubAllGlobals());

  it("처음 방문하면 아무 자리도 비우지 않는다", () => {
    const dataset = openPage();
    runScript();
    expect(dataset).toEqual({});
  });

  it("저장한 힌트를 다음 페이지 로드에서 <html>에 옮긴다", () => {
    saveLayoutHint("imageJobQueue", "collapsed");
    saveLayoutHint("attendanceChip", "shown");

    const dataset = openPage();
    runScript();
    expect(dataset).toEqual({
      imageJobQueue: "collapsed",
      attendanceChip: "shown",
    });
  });

  it("언어를 바꿔 <html> 속성이 지워져도 저장한 힌트를 되살린다", () => {
    saveLayoutHint("imageJobQueue", "collapsed");

    const dataset = openPage();
    restoreLayoutHints();
    expect(dataset).toEqual({ imageJobQueue: "collapsed" });
  });

  it("인라인 스크립트와 언어 전환 뒤 복원은 같은 결과를 낸다", () => {
    // 같은 일을 하는 코드가 두 벌이라, 한쪽만 고치면 여기서 걸린다.
    saveLayoutHint("imageJobQueue", "open");
    saveLayoutHint("attendanceChip", "shown");

    const loaded = openPage();
    runScript();
    const restored = openPage();
    restoreLayoutHints();

    expect(Object.keys(loaded)).toHaveLength(2);
    expect(restored).toEqual(loaded);
  });

  it("값을 지우면 지금 화면과 다음 로드에서 모두 사라진다", () => {
    const current = openPage();
    saveLayoutHint("imageJobQueue", "open");
    expect(current).toEqual({ imageJobQueue: "open" });
    saveLayoutHint("imageJobQueue", null);
    expect(current).toEqual({});

    const next = openPage();
    runScript();
    expect(next).toEqual({});
  });

  it("저장소가 막혀 있어도 오류를 내지 않는다", () => {
    const blocked = () => {
      throw new Error("SecurityError");
    };
    vi.stubGlobal("localStorage", {
      getItem: blocked,
      setItem: blocked,
      removeItem: blocked,
    });
    const dataset = openPage();

    expect(runScript).not.toThrow();
    expect(restoreLayoutHints).not.toThrow();
    expect(() => saveLayoutHint("attendanceChip", "shown")).not.toThrow();
    // 저장은 못 해도 새로고침 없이 다시 올 때는 쓸 수 있다.
    expect(dataset).toEqual({ attendanceChip: "shown" });
  });
});
