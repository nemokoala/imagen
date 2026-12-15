/**
 * 지난번에 그린 배치를 기억해, 데이터를 받기 전에 같은 자리를 비워 두는 힌트.
 *
 * 생성 요청 패널과 출석 칩은 API 응답을 받아야 보일지 정해져서, 응답이 오는 순간 옆과 아래 내용을 밀었다.
 * 무조건 자리를 비우면 요청이 없거나 출석이 꺼진 화면에서 반대로 빈자리가 사라지며 움직이므로, 지난 결과를 따른다.
 * 지난번과 결과가 달라졌을 때만 한 번 움직인다.
 *
 * 값은 <html>의 data 속성에 두고 자리 표시는 CSS(`in-data-[...]`)로만 켠다. 서버 HTML은 React가 붙기 전에
 * 먼저 그려지므로, 마운트 뒤에 상태로 읽으면 이미 그려진 화면이 움직인다.
 */
interface LayoutHints {
  /** 생성 페이지의 요청 패널. 요청이 없으면 값이 없다. data-image-job-queue */
  imageJobQueue: "open" | "collapsed";
  /** 출석 칩. 출석 기능이 꺼져 있으면 값이 없다. data-attendance-chip */
  attendanceChip: "shown";
}

const STORAGE_KEYS: Record<keyof LayoutHints, string> = {
  imageJobQueue: "layoutHint.imageJobQueue",
  attendanceChip: "layoutHint.attendanceChip",
};

/** 루트 레이아웃의 <body> 맨 앞에 넣는 인라인 스크립트. 첫 화면을 그리기 전에 저장된 힌트를 <html>에 옮긴다. */
export const LAYOUT_HINT_SCRIPT = `try{var k=${JSON.stringify(STORAGE_KEYS)};for(var n in k){var v=localStorage.getItem(k[n]);if(v)document.documentElement.dataset[n]=v}}catch(e){}`;

/**
 * 저장된 힌트를 <html>에 다시 옮긴다. 새로고침 없이 언어를 바꾸면 루트 레이아웃이 다시 마운트되며 <html>의 속성이
 * 지워지는데, 클라이언트에서 새로 만든 인라인 스크립트는 실행되지 않는다.
 */
export function restoreLayoutHints() {
  try {
    for (const [name, key] of Object.entries(STORAGE_KEYS)) {
      const value = localStorage.getItem(key);
      if (value) document.documentElement.dataset[name] = value;
    }
  } catch {}
}

/** 데이터를 받아 실제 배치가 정해지면 부른다. 다음 방문과, 새로고침 없이 이 화면에 다시 올 때 쓴다. */
export function saveLayoutHint<Name extends keyof LayoutHints>(
  name: Name,
  value: LayoutHints[Name] | null,
) {
  const { dataset } = document.documentElement;
  if (value === null) delete dataset[name];
  else dataset[name] = value;

  // 저장소가 막혀 있으면 힌트 없이 예전처럼 그린다.
  try {
    if (value === null) localStorage.removeItem(STORAGE_KEYS[name]);
    else localStorage.setItem(STORAGE_KEYS[name], value);
  } catch {}
}

export function imageJobQueueHint(
  jobCount: number,
  collapsed: boolean,
): LayoutHints["imageJobQueue"] | null {
  if (jobCount === 0) return null;
  return collapsed ? "collapsed" : "open";
}
