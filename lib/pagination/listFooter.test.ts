import { describe, expect, it } from "vitest";
import { getListFooterState } from "./listFooter";

const idle = {
  inView: false,
  isFetching: false,
  isFetchingNextPage: false,
  isFetchNextPageError: false,
};

describe("getListFooterState", () => {
  it("감지 영역이 보이고 진행 중인 요청이 없으면 다음 페이지를 요청한다", () => {
    expect(getListFooterState({ ...idle, inView: true }).shouldFetchNext).toBe(
      true,
    );
  });

  it("감지 영역이 보이지 않으면 요청하지 않는다", () => {
    expect(getListFooterState(idle).shouldFetchNext).toBe(false);
  });

  it("정기 조회 중에는 다음 페이지를 요청하지 않는다", () => {
    // fetchNextPage가 진행 중인 정기 조회를 취소하지 않게 한다.
    expect(
      getListFooterState({ ...idle, inView: true, isFetching: true })
        .shouldFetchNext,
    ).toBe(false);
  });

  it("다음 페이지 요청이 실패한 뒤에는 자동으로 다시 요청하지 않는다", () => {
    expect(
      getListFooterState({ ...idle, inView: true, isFetchNextPageError: true })
        .shouldFetchNext,
    ).toBe(false);
  });

  it("정기 조회만 진행 중이면 다음 목록 로딩을 표시하지 않는다", () => {
    expect(
      getListFooterState({ ...idle, inView: true, isFetching: true })
        .showLoading,
    ).toBe(false);
  });

  it("다음 페이지를 받는 중에는 로딩을 표시한다", () => {
    expect(
      getListFooterState({
        ...idle,
        inView: true,
        isFetching: true,
        isFetchingNextPage: true,
      }).showLoading,
    ).toBe(true);
  });
});
