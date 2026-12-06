/** 탐색 페이지 상단 쇼케이스용으로 서버에서 가져올 인기 이미지 개수 */
export const SHOWCASE_IMAGE_LIMIT = 16;

/** 모바일에서 실제로 렌더링할 쇼케이스 슬라이드 개수 */
export const MOBILE_SHOWCASE_COUNT = 8;

/** 로컬에 저장한 생성 이미지 주소의 앞부분. 이 주소의 이미지만 썸네일이 있다. */
export const LOCAL_IMAGE_URL_PREFIX = "/api/uploads/images/";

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
 * 인기 이미지 쿼리 키.
 * 서버 컴포넌트의 prefetch와 클라이언트 useQuery가 반드시 같은 키를 써야
 * hydration 시 재요청 없이 캐시가 그대로 이어진다.
 */
export const topLikedImagesQueryKey = (limit: number) =>
  ["topLikedImages", limit] as const;

// 새로고침하거나 다른 페이지에 다녀오면 생성 페이지의 화면 상태가 사라진다. 따라가던 작업 번호를 탭 저장소에 두었다가 이어서 따라간다.
// 회원 탈퇴 때도 이 값을 지운다.
export const TRACKED_JOB_STORAGE_KEY = "generate.trackedJobId";
