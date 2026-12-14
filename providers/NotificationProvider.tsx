"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "@/i18n/navigation";
import { getToken, onMessage } from "firebase/messaging";
import { messaging } from "@/lib/firebase";
import { FetchUtil } from "@/lib/Fetch.util";
import { useUserStore } from "@/stores/userStore";

interface NotificationContextType {
  fcmToken: string | null;
  permission: NotificationPermission;
  /** 브라우저 권한 창을 띄운다. 클릭 핸들러 안에서 다른 await보다 먼저 불러야 Safari·Firefox가 무시하지 않는다. */
  requestPermission: () => Promise<NotificationPermission | null>;
  checkPermission: () => NotificationPermission | null;
  notificationContent: { title: string; body: string } | null;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined,
);

export const NotificationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const router = useRouter();
  // 토큰을 서버(/api/fcm)에 저장하려면 로그인돼 있어야 한다. 비로그인으로 부르면 401만 남는다.
  const userId = useUserStore((state) => state.user?.id ?? null);
  const isAuthLoading = useUserStore((state) => state.isLoading);
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [notificationContent, setNotificationContent] = useState<{
    title: string;
    body: string;
  } | null>(null);

  // messaging은 서비스 워커·Notification·보안 컨텍스트를 모두 갖춘 브라우저에서만 만들어진다(lib/firebase.ts).
  // 권한은 있어도 토큰을 받을 수 없는 환경(http 주소 등)에서는 물어도 소용이 없어 미지원으로 본다.
  const checkPermission = useCallback((): NotificationPermission | null => {
    if (!messaging) {
      console.log("This browser does not support desktop notification");
      return null;
    }

    const currentPermission = Notification.permission;
    setPermission(currentPermission);
    console.log("checkPermission", currentPermission);
    return currentPermission;
  }, []);

  // Service Worker를 가져오거나 등록하는 헬퍼 함수
  const getServiceWorkerRegistration = useCallback(async () => {
    if (!("serviceWorker" in navigator)) {
      return null;
    }

    try {
      // 이미 등록된 Service Worker가 있는지 확인
      const existingRegistration =
        await navigator.serviceWorker.getRegistration(
          "/firebase-messaging-sw.js",
        );

      if (existingRegistration) {
        console.log(
          "Existing Service Worker found with scope:",
          existingRegistration.scope,
        );
        // Service Worker가 활성화될 때까지 대기
        await existingRegistration.update();
        return existingRegistration;
      }

      // 등록된 Service Worker가 없으면 새로 등록
      const registration = await navigator.serviceWorker.register(
        "/firebase-messaging-sw.js",
      );
      // 등록 직후 즉시 사용 가능한 상태(Active)가 될 때까지 대기
      await navigator.serviceWorker.ready;

      console.log("Service Worker registered with scope:", registration.scope);
      return registration;
    } catch (err) {
      console.error("Service Worker registration failed:", err);
      return null;
    }
  }, []);

  // 권한이 granted일 때 토큰을 가져오는 함수
  const getFCMToken = useCallback(async () => {
    if (!messaging) {
      console.error("Messaging is not initialized");
      return;
    }

    const registration = await getServiceWorkerRegistration();
    if (!registration) {
      console.error("Service Worker registration is not available");
      return;
    }

    try {
      const token = await getToken(messaging, {
        vapidKey: process.env.NEXT_PUBLIC_VAPID_KEY,
        serviceWorkerRegistration: registration,
      });

      if (token) {
        setFcmToken(token);
        await FetchUtil.post("/api/fcm", {
          token: token,
        });
      } else {
        console.log(
          "No registration token available. Request permission to generate one.",
        );
      }
    } catch (error) {
      console.log("An error occurred while retrieving token. ", error);
    }
  }, [getServiceWorkerRegistration]);

  // 토큰 등록은 아래 effect가 permission이 granted로 바뀌는 것을 보고 한다.
  // 여기서도 부르면 effect와 겹쳐 /api/fcm을 두 번 보낸다.
  const requestPermission = useCallback(async () => {
    if (!messaging) {
      console.log("This browser does not support web push");
      return null;
    }

    try {
      const permissionStatus = await Notification.requestPermission();
      setPermission(permissionStatus);
      return permissionStatus;
    } catch (error) {
      console.log("Notification permission request failed. ", error);
      return null;
    }
  }, []);

  useEffect(() => {
    // Service Worker 업데이트 확인 (페이지 로드 시)
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistration("/firebase-messaging-sw.js")
        .then((registration) => {
          if (registration) {
            // 업데이트 확인 (새 버전이 있으면 다운로드)
            registration.update();
          }
        })
        .catch((err) => {
          console.log("Service Worker update check failed:", err);
        });
    }
  }, []);

  // 페이지가 뜰 때는 현재 권한을 읽기만 하고 묻지 않는다.
  // 사용자 제스처 없는 요청은 Safari·Firefox가 무시하고, Chrome은 거부가 쌓이면 조용한 UI로 숨긴다.
  // 첫 화면에서 "차단"을 누르면 다시 물을 수도 없다. 권한은 생성 페이지의 사전 안내나 알림 팝오버에서 클릭으로 묻는다.
  useEffect(() => {
    if (messaging) {
      setPermission(Notification.permission);
    }
  }, []);

  // 권한이 있고 로그인이 확인되면 토큰을 받아 서버에 저장한다.
  // 마운트 뒤에 로그인하거나 계정을 바꿔도 userId가 바뀌어 다시 등록된다.
  useEffect(() => {
    if (permission !== "granted" || !userId || isAuthLoading) return;
    void getFCMToken();
  }, [permission, userId, isAuthLoading, getFCMToken]);

  useEffect(() => {
    // fcmToken이 생성된 후에만 포그라운드 메시지 리스너 등록
    if (typeof window !== "undefined" && messaging && fcmToken) {
      const unsubscribe = onMessage(messaging, (payload) => {
        console.log("Foreground Message received. ", payload);

        const { title, body, icon } = payload.data || {};
        if (title) {
          const notification = new Notification(title, {
            body,
            icon: icon || "/icon.png",
          });
          setNotificationContent({ title, body });
          notification.onclick = (event) => {
            event.preventDefault(); // 브라우저가 알림 탭을 포커스하는 기본 동작 방지
            const link = payload.data?.link;
            if (link) {
              router.push(link);
            }
          };
        }
      });
      return () => unsubscribe();
    }
  }, [router, fcmToken]);

  return (
    <NotificationContext.Provider
      value={{
        fcmToken,
        permission,
        requestPermission,
        checkPermission,
        notificationContent,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      "useNotification must be used within a NotificationProvider",
    );
  }
  return context;
};
