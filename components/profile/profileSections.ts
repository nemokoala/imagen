/** 프로필 왼쪽 메뉴의 항목. 주소의 `?tab=` 값이고, 메뉴에 이 순서로 놓인다. */
export const PROFILE_SECTIONS = [
  "images",
  "comments",
  "jobs",
  "credits",
  "settings",
] as const;

export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

/** 주소에 tab이 없거나 보여 줄 수 없는 값이면 여는 항목 */
export const DEFAULT_PROFILE_SECTION: ProfileSection = "images";

// 생성 요청·크레딧 내역·설정은 본인 계정의 것이라 남의 프로필에는 두지 않는다.
const OWN_ONLY_SECTIONS: readonly ProfileSection[] = [
  "jobs",
  "credits",
  "settings",
];

/** 이 프로필의 왼쪽 메뉴에 놓을 항목 */
export function visibleProfileSections(
  isOwnProfile: boolean,
): ProfileSection[] {
  return isOwnProfile
    ? [...PROFILE_SECTIONS]
    : PROFILE_SECTIONS.filter((s) => !OWN_ONLY_SECTIONS.includes(s));
}

/**
 * 주소의 tab 값으로 열 항목을 정한다.
 * 없거나 모르는 값, 남의 프로필에서 본인 전용 항목을 가리키면 기본 항목을 연다.
 * 그대로 두면 메뉴에 없는 항목이 선택된 채 오른쪽이 비어 보인다.
 */
export function resolveProfileSection(
  requested: string | null,
  isOwnProfile: boolean,
): ProfileSection {
  return (
    visibleProfileSections(isOwnProfile).find((s) => s === requested) ??
    DEFAULT_PROFILE_SECTION
  );
}
