import { LIST_ORIGIN_STORAGE_KEY } from "@/constants/image.constants";

/**
 * 이미지 상세의 "목록으로"가 뒤로 갈지(`back`), 기본 목록으로 보낼지(`fallback`) 정한다.
 *
 * 뒤로 가는 것은 바로 전 기록이 목록일 때뿐이다. 목록에서 카드를 누를 때 그 이미지 번호를 남기고,
 * 이웃 카드는 기록을 바꿔(replace) 이동하면서 번호만 옮긴다. 그래서 목록에서 들어온 뒤 이웃만 넘겼다면
 * 남긴 번호가 지금 이미지와 같다. 생성 페이지·로그인·알림 등 다른 길로 들어왔으면 번호가 다르거나 없다.
 *
 * `canGoBack`은 Navigation API 값이다. false면 이 사이트 안에 돌아갈 기록이 없는 것이다
 * (목록에서 새 탭으로 열면 탭 저장소가 복사되어 번호가 맞아 보일 수 있다). 없는 브라우저는 undefined다.
 */
export function resolveBackTarget({
  listOriginImageId,
  currentImageId,
  canGoBack,
}: {
  listOriginImageId: number | null;
  currentImageId: number;
  canGoBack: boolean | undefined;
}): "back" | "fallback" {
  if (canGoBack === false) return "fallback";
  return listOriginImageId === currentImageId ? "back" : "fallback";
}

/** 탭 저장소 값을 이미지 번호로 읽는다. 정수가 아니면(손으로 고쳤거나 예전 형식) 없는 것으로 본다 */
export function parseListOriginImageId(raw: string | null): number | null {
  if (raw === null || !/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

// 탭 저장소는 사생활 보호 모드·차단 설정에서 접근 자체가 예외를 던질 수 있다. 그때는 기록 없이 동작한다
// ("목록으로"가 기본 목록으로 간다).

export function readListOriginImageId(): number | null {
  try {
    return parseListOriginImageId(
      sessionStorage.getItem(LIST_ORIGIN_STORAGE_KEY),
    );
  } catch {
    return null;
  }
}

/** 목록에서 카드를 눌렀을 때 */
export function rememberListOrigin(imageId: number) {
  try {
    sessionStorage.setItem(LIST_ORIGIN_STORAGE_KEY, String(imageId));
  } catch {
    // 남기지 못하면 기본 목록으로 간다
  }
}

/** 상세에서 이웃 카드로 넘어갔을 때. 목록에서 들어온 기록이 지금 이미지의 것일 때만 따라 옮긴다 */
export function moveListOrigin(fromImageId: number, toImageId: number) {
  if (readListOriginImageId() !== fromImageId) return;
  rememberListOrigin(toImageId);
}
