import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { User } from "@/types/user.interfaces";
import { saveLayoutHint } from "@/lib/layoutHints";

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Actions
  setUser: (user: User) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
  login: (user: User) => void;
  logout: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: true,

      setUser: (user) => set({ user, isAuthenticated: true }),

      clearUser: () => set({ user: null, isAuthenticated: false }),

      setLoading: (isLoading) => set({ isLoading }),

      login: (user) =>
        set({
          user,
          isAuthenticated: true,
          isLoading: false,
        }),

      logout: () => {
        // 요청 패널이 보였는지는 사용자마다 다르다. 남겨 두면 요청이 없는 계정으로 로그인했을 때 자리 표시가 나타났다 사라진다.
        // 출석 칩은 사이트 전체 설정을 따르므로 그대로 둔다.
        saveLayoutHint("imageJobQueue", null);
        set({
          user: null,
          isAuthenticated: false,
          isLoading: false,
        });
      },
    }),
    {
      name: "user-storage", // sessionStorage 키 이름
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        if (state) {
          // 세션 스토리지 읽기 완료 후 자동으로 false로 설정
          state.setLoading(false);
        }
      },
    },
  ),
);
