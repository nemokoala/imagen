import { create } from "zustand";

/**
 * 헤더 뒤로 콘텐츠가 깔리는 페이지(탐색)가 자기 스크롤 위치를 헤더에 알려 준다.
 * 탐색은 window 가 아니라 자기 컨테이너에서 스크롤해서 헤더가 직접 알 수 없기 때문이다.
 * 맨 위에서는 헤더를 투명하게 두어 배경이 이어지게 하고, 내려가면 반투명 배경을 깐다.
 */
interface HeaderState {
  isPageScrolled: boolean;
  setPageScrolled: (isPageScrolled: boolean) => void;
}

export const useHeaderStore = create<HeaderState>((set) => ({
  isPageScrolled: false,
  setPageScrolled: (isPageScrolled) => set({ isPageScrolled }),
}));
