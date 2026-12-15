import type { AppLocale } from "@/i18n/routing";

// 네임스페이스마다 파일을 나눠 두고 여기서 합친다. 새 네임스페이스는 두 언어 모두 여기에 추가한다.
const loaders = {
  ko: async () => ({
    common: (await import("./ko/common.json")).default,
    auth: (await import("./ko/auth.json")).default,
    home: (await import("./ko/home.json")).default,
    gallery: (await import("./ko/gallery.json")).default,
    imageDetail: (await import("./ko/imageDetail.json")).default,
    generate: (await import("./ko/generate.json")).default,
    profile: (await import("./ko/profile.json")).default,
    attendance: (await import("./ko/attendance.json")).default,
    notification: (await import("./ko/notification.json")).default,
    metadata: (await import("./ko/metadata.json")).default,
    legal: (await import("./ko/legal.json")).default,
  }),
  en: async () => ({
    common: (await import("./en/common.json")).default,
    auth: (await import("./en/auth.json")).default,
    home: (await import("./en/home.json")).default,
    gallery: (await import("./en/gallery.json")).default,
    imageDetail: (await import("./en/imageDetail.json")).default,
    generate: (await import("./en/generate.json")).default,
    profile: (await import("./en/profile.json")).default,
    attendance: (await import("./en/attendance.json")).default,
    notification: (await import("./en/notification.json")).default,
    metadata: (await import("./en/metadata.json")).default,
    legal: (await import("./en/legal.json")).default,
  }),
} satisfies Record<AppLocale, () => Promise<unknown>>;

export type Messages = Awaited<ReturnType<(typeof loaders)["ko"]>>;

export const loadMessages = (locale: AppLocale) => loaders[locale]();
