import { useCallback, useSyncExternalStore } from "react";

/**
 * 미디어 쿼리가 맞는지 돌려준다. 서버와 하이드레이션 첫 렌더에서는 false다.
 * 모양만 바꿀 때는 Tailwind 중단점을 쓰고, 화면 폭에 따라 그릴지 말지를 정해야 할 때만 쓴다.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
