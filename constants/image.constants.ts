/** 탐색 페이지 상단 쇼케이스용으로 서버에서 가져올 인기 이미지 개수 */
export const SHOWCASE_IMAGE_LIMIT = 16;

/** 모바일에서 실제로 렌더링할 쇼케이스 슬라이드 개수 */
export const MOBILE_SHOWCASE_COUNT = 8;

/** 로컬에 저장한 생성 이미지 주소의 앞부분. 이 주소의 이미지만 썸네일이 있다. */
export const LOCAL_IMAGE_URL_PREFIX = "/api/uploads/images/";

/**
 * 편집에 올릴 수 있는 이미지 형식과 최대 크기(원본·참고 이미지 모두). 편집 폼과 갤러리 이미지 불러오기가 같이 쓴다.
 * 편집 접수 검사(editRequestService)는 같은 값을 따로 두고 거절한다. 바꾸면 함께 바꾼다.
 */
export const EDIT_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const EDIT_IMAGE_MAX_BYTES = 10 * 1024 * 1024;

/** 갤러리 카드용 썸네일은 원본 옆에 `<원본 파일 이름>.thumb.webp`로 둔다. */
export const THUMBNAIL_SUFFIX = ".thumb.webp";

/** 썸네일 폭(px). PC 5열 카드(300~370px)는 1.5배율까지, 폰 2열 카드(약 180px)는 3배율까지 덮는다. */
export const THUMBNAIL_WIDTH = 640;

/**
 * 썸네일 WebP 품질. 75→80에서 화질이 가장 많이 좋아지고(생성 이미지 표본의 최저 SSIM 0.939→0.953)
 * 용량은 중앙값 33→40KB로 늘어난다. 변환 시간은 품질과 거의 무관하다(원본 PNG 읽기가 대부분).
 */
export const THUMBNAIL_QUALITY = 80;

/**
 * 이미지 상세 아래 이웃 이미지 줄에서 한쪽에 놓을 기본 개수. 한쪽이 모자라면 반대쪽에서 채운다(`pickAdjacentWindow`).
 * 상세 페이지·`/api/images/[id]`·줄의 칸 폭이 모두 이 값을 따른다.
 */
export const ADJACENT_PER_SIDE = 3;

/** 이웃 이미지 줄의 칸 수(이웃 + 지금 이미지) */
export const ADJACENT_SLOT_COUNT = ADJACENT_PER_SIDE * 2 + 1;

/**
 * 목록(갤러리·프로필)에서 카드를 눌러 이미지 상세로 들어갈 때 그 이미지 번호를 탭 저장소에 둔다.
 * 상세의 "목록으로"가 바로 전 기록이 목록일 때만 뒤로 가게 한다(`resolveBackTarget`).
 */
export const LIST_ORIGIN_STORAGE_KEY = "imageDetail.listOrigin";

/** 돌아갈 목록을 알 수 없을 때 "목록으로"가 보낼 곳 */
export const FALLBACK_LIST_URL = "/explore";

/**
 * 인기 이미지 쿼리 키.
 * 서버 컴포넌트의 prefetch와 클라이언트 useQuery가 반드시 같은 키를 써야
 * hydration 시 재요청 없이 캐시가 그대로 이어진다.
 */
export const topLikedImagesQueryKey = (limit: number) =>
  ["topLikedImages", limit] as const;

// 새로고침하거나 다른 페이지에 다녀오면 생성 페이지의 화면 상태가 사라진다. 따라가던 작업 번호를 탭 저장소에 두었다가 이어서 따라간다.
// 회원 탈퇴 때도 이 값을 지운다.
export const TRACKED_JOB_STORAGE_KEY = "generate.trackedJobId";
