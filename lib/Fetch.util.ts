import { useUserStore } from "@/stores/userStore";
import { removeCookie } from "./action";
import { REFRESH_TOKEN_COOKIE } from "@/constants/auth.constants";
import { translateApiErrorMessage } from "@/lib/i18n/apiErrorMessages";
import { routing } from "@/i18n/routing";
import { hasLocale } from "next-intl";

// 화면의 언어. 루트 레이아웃이 <html lang>에 넣어 둔다. React 밖 모듈이라 훅 대신 문서에서 읽는다.
const currentLocale = () => {
  const lang =
    typeof document === "undefined" ? undefined : document.documentElement.lang;
  return hasLocale(routing.locales, lang) ? lang : routing.defaultLocale;
};

// 진행 중인 토큰 갱신. 동시에 401을 받은 요청들이 갱신 한 번을 함께 기다리게 한다.
let refreshPromise: Promise<boolean> | null = null;

const handleFetchResponse = async (
  endpoint: string,
  options: RequestInit,
  isRetry = false,
): Promise<Response> => {
  const apiUrl = "";

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  } as Record<string, string>;

  if (options.body instanceof FormData) {
    delete headers["Content-Type"];
  }

  const response = await fetch(`${apiUrl}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // 401 에러 && 첫 시도일 때만 토큰 갱신 후 재시도
  if (response.status === 401 && !isRetry) {
    const refreshed = await refreshToken();
    if (refreshed) {
      return handleFetchResponse(endpoint, options, true);
    }
  }

  return response;
};

const handleFetchJSON = async (
  endpoint: string,
  options: RequestInit,
): Promise<unknown> => {
  const response = await handleFetchResponse(endpoint, options);
  const data = await response.json();

  if (!response.ok) {
    const locale = currentLocale();
    const errorMessage = data.message
      ? translateApiErrorMessage(data.message, locale)
      : locale === "en"
        ? "The request failed."
        : "요청에 실패했습니다";
    // 호출부에서 toast 등으로 처리되는 예상된 에러이므로 warn 사용
    // (console.error는 dev overlay를 띄움)
    console.warn(`[${response.status}] ${endpoint}: ${errorMessage}`);
    const error = new Error(errorMessage) as Error & {
      code?: string;
      statusCode?: number;
    };
    error.code = data.code;
    error.statusCode = response.status;
    throw error;
  }

  return data;
};

const requestTokenRefresh = async (): Promise<boolean> => {
  try {
    // 항상 상대 경로 사용 (크로스 오리진 CORS 문제 방지)
    const response = await fetch(`/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (response.ok) {
      return true;
    }

    // refresh 실패 시 쿠키 삭제
    useUserStore.getState().logout();
    await removeCookie(REFRESH_TOKEN_COOKIE);
    return false;
  } catch (error) {
    console.error("토큰 갱신 실패:", error);
    await removeCookie(REFRESH_TOKEN_COOKIE);
    return false;
  }
};

const refreshToken = (): Promise<boolean> => {
  refreshPromise ??= requestTokenRefresh().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
};

export const FetchUtil = {
  get: async (endpoint: string, options: RequestInit = {}) => {
    return handleFetchJSON(endpoint, { method: "GET", ...options });
  },

  post: async <T>(endpoint: string, data: T, options: RequestInit = {}) => {
    const isFormData = data instanceof FormData;
    return handleFetchJSON(endpoint, {
      method: "POST",
      body: isFormData ? (data as BodyInit) : JSON.stringify(data),
      ...options,
    });
  },

  postRaw: async <T>(endpoint: string, data: T, options: RequestInit = {}) => {
    const isFormData = data instanceof FormData;
    return handleFetchResponse(endpoint, {
      method: "POST",
      body: isFormData ? (data as BodyInit) : JSON.stringify(data),
      ...options,
    });
  },

  put: async <T>(endpoint: string, data: T, options: RequestInit = {}) => {
    const isFormData = data instanceof FormData;
    return handleFetchJSON(endpoint, {
      method: "PUT",
      body: isFormData ? (data as BodyInit) : JSON.stringify(data),
      ...options,
    });
  },

  patch: async <T>(endpoint: string, data: T, options: RequestInit = {}) => {
    const isFormData = data instanceof FormData;
    return handleFetchJSON(endpoint, {
      method: "PATCH",
      body: isFormData ? (data as BodyInit) : JSON.stringify(data),
      ...options,
    });
  },

  delete: async <T>(endpoint: string, data: T, options: RequestInit = {}) => {
    const isFormData = data instanceof FormData;
    return handleFetchJSON(endpoint, {
      method: "DELETE",
      body: isFormData ? (data as BodyInit) : JSON.stringify(data),
      ...options,
    });
  },
};
