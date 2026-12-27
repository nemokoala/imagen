/** 프로필 메뉴의 항목. 주소의 `?tab=` 값이고, 메뉴에 이 순서로 놓인다. */
export const PROFILE_SECTIONS = [
  "images",
  "comments",
  "notifications",
  "jobs",
  "credits",
  "settings",
] as const;

export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

/** 주소가 가리키는 항목이 없을 때 여는 항목 */
export const DEFAULT_PROFILE_SECTION: ProfileSection = "images";

// 알림·생성 요청·크레딧 내역·설정은 본인 계정의 것이라 남의 프로필에는 두지 않는다.
const OWN_ONLY_SECTIONS: readonly ProfileSection[] = [
  "notifications",
  "jobs",
  "credits",
  "settings",
];

/** 이 프로필의 메뉴에 놓을 항목 */
export function visibleProfileSections(
  isOwnProfile: boolean,
): ProfileSection[] {
  return isOwnProfile
    ? [...PROFILE_SECTIONS]
    : PROFILE_SECTIONS.filter((s) => !OWN_ONLY_SECTIONS.includes(s));
}

/**
 * 주소의 tab 값이 가리키는 항목. 없거나 모르는 값, 남의 프로필에서 본인 전용 항목이면 null이다.
 * 본인 프로필의 좁은 화면은 null이면 메뉴 목록을, 아니면 그 항목만 보여 준다.
 */
export function findProfileSection(
  requested: string | null,
  isOwnProfile: boolean,
): ProfileSection | null {
  return (
    visibleProfileSections(isOwnProfile).find((s) => s === requested) ?? null
  );
}

/**
 * 메뉴 옆에 늘 내용을 보여 주는 화면에서 열 항목. 주소가 가리키는 항목이 없으면 기본 항목을 연다.
 * 그대로 두면 메뉴에 없는 항목이 선택된 채 내용이 비어 보인다.
 */
export function resolveProfileSection(
  requested: string | null,
  isOwnProfile: boolean,
): ProfileSection {
  return findProfileSection(requested, isOwnProfile) ?? DEFAULT_PROFILE_SECTION;
}

/**
 * 바로 전 기록이 지금 프로필의 메뉴 목록인지. 그러면 "프로필" 버튼이 새로 이동하지 않고 뒤로 간다.
 * 늘 메뉴 주소로 바꿔 끼우면 드나들 때마다 같은 메뉴 기록이 쌓여, 기기의 뒤로 가기를 여러 번 눌러야 나간다.
 * 알림·생성 페이지에서 항목으로 바로 들어왔거나 언어를 바꿔 주소가 달라졌으면 false다.
 */
export function isPreviousProfileMenu(
  previousUrl: string | null | undefined,
  currentUrl: string,
): boolean {
  if (!previousUrl) return false;
  const previous = new URL(previousUrl);
  const current = new URL(currentUrl);
  return (
    previous.origin === current.origin &&
    previous.pathname === current.pathname &&
    findProfileSection(previous.searchParams.get("tab"), true) === null
  );
}
