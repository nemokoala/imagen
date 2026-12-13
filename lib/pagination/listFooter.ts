export interface ListFooterInput {
  /** 목록 끝의 감지 영역이 화면에 보이는지 */
  inView: boolean;
  /** 정기 조회·재조회를 포함해 이 목록의 요청이 진행 중인지 */
  isFetching: boolean;
  /** 다음 페이지 요청이 진행 중인지 */
  isFetchingNextPage: boolean;
  /** 마지막 다음 페이지 요청이 실패했는지 */
  isFetchNextPageError: boolean;
}

/**
 * 무한 스크롤 목록 하단의 자동 요청과 로딩 표시를 정한다.
 * - 자동 요청은 어떤 요청이든 진행 중이면 미룬다. fetchNextPage가 진행 중인 정기 조회를 취소하기 때문이다.
 *   실패한 뒤에도 감지 영역이 계속 보이므로 자동으로 다시 요청하지 않고 사용자의 다시 시도를 기다린다.
 * - 로딩 표시는 다음 페이지를 받을 때만 한다. 요청 기록은 진행 중 작업이 있으면 10초마다 다시
 *   조회하는데, 그때마다 스피너가 깜빡이고 스크린 리더가 "다음 목록을 불러오는 중"을 읽으면 안 된다.
 */
export function getListFooterState({
  inView,
  isFetching,
  isFetchingNextPage,
  isFetchNextPageError,
}: ListFooterInput) {
  return {
    shouldFetchNext: inView && !isFetching && !isFetchNextPageError,
    showLoading: isFetchingNextPage,
  };
}
