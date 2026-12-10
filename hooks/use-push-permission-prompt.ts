"use client";

import { createElement, useCallback } from "react";
import { toast } from "sonner";
import { PushPromptToast } from "@/components/notification/PushPromptToast";
import { useNotification } from "@/providers/NotificationProvider";
import { useUserStore } from "@/stores/userStore";
import { isLocalModel } from "@/constants/model.constants";
import {
  PUSH_PROMPT_DISMISSED_AT_KEY,
  PUSH_PROMPT_TOAST_DURATION_MS,
  PUSH_PROMPT_TOAST_ID,
} from "@/constants/notification.constants";
import {
  parseDismissedAt,
  shouldOfferPushPrompt,
  type PushPromptTrigger,
} from "@/lib/notification/pushPrompt";
import type { ImageJob } from "@/types/imageJob.interfaces";

// 사생활 보호 모드 등에서는 localStorage 접근이 예외를 던진다. 읽지 못하면 기록이 없는 것으로 본다.
function readDismissedAt(): number | null {
  try {
    return parseDismissedAt(localStorage.getItem(PUSH_PROMPT_DISMISSED_AT_KEY));
  } catch {
    return null;
  }
}

function writeDismissedAt(at: number) {
  try {
    localStorage.setItem(PUSH_PROMPT_DISMISSED_AT_KEY, String(at));
  } catch {}
}

/**
 * 생성 요청 접수나 댓글 작성 직후 웹 푸시를 켤지 앱 안에서 먼저 묻는다.
 * [알림 받기]를 눌러야 브라우저 권한 창을 띄운다. 클릭 핸들러 안에서 바로 불러야 사용자 제스처로 인정된다.
 */
export function usePushPermissionPrompt() {
  const { checkPermission, requestPermission } = useNotification();
  const isLoggedIn = useUserStore((state) => Boolean(state.user));

  const enablePush = useCallback(async () => {
    // 권한 창보다 먼저 await를 두면 제스처가 끊겨 Safari·Firefox가 요청을 무시한다.
    const result = await requestPermission();
    if (result === "granted") {
      toast.success("웹 푸시 알림을 켰어요.");
    } else if (result === "denied") {
      toast.error("알림이 차단됐어요.", {
        description:
          "브라우저 사이트 설정에서 알림을 허용하면 다시 켤 수 있어요.",
      });
    }
    // 권한 창을 그냥 닫으면(default) 아무것도 남기지 않는다. 다음 접수 때 다시 묻는다.
  }, [requestPermission]);

  const offer = useCallback(
    (trigger: PushPromptTrigger, title: string, description: string) => {
      const shouldOffer = shouldOfferPushPrompt({
        // context의 permission은 미지원 브라우저에서도 "default"로 남아 있어 여기서 직접 읽는다.
        permission: checkPermission(),
        isLoggedIn,
        trigger,
        lastDismissedAt: readDismissedAt(),
        now: Date.now(),
      });
      if (!shouldOffer) return;

      // 이 파일은 .ts라 JSX 대신 createElement로 그린다.
      toast.custom(
        (toastId) =>
          createElement(PushPromptToast, {
            toastId,
            title,
            description,
            onEnable: () => {
              void enablePush();
            },
            onLater: () => writeDismissedAt(Date.now()),
          }),
        { id: PUSH_PROMPT_TOAST_ID, duration: PUSH_PROMPT_TOAST_DURATION_MS },
      );
    },
    [checkPermission, isLoggedIn, enablePush],
  );

  /** 생성·편집 요청이 접수(202)된 직후에 부른다. 클라우드 모델이면 묻지 않는다. */
  const offerForJob = useCallback(
    (job: ImageJob) => {
      // 서버는 AI 서버를 기다린 작업만 끝났을 때 푸시를 보낸다(imageJobService의 notifyOnFinish).
      // 바로 처리되는 작업에는 "이 작업이 끝나면 알려준다"고 약속하지 않는다.
      const [title, description] = job.waitingForServer
        ? [
            "생성이 끝나면 알려드릴까요?",
            "브라우저 알림을 켜 두면 이 화면을 떠나도 서버가 켜져 완성됐을 때 알려드려요.",
          ]
        : [
            "브라우저 알림을 켜 둘까요?",
            "AI 서버가 꺼져 대기열에 맡긴 생성이 끝나거나, 내 이미지에 좋아요·댓글이 달리면 알려드려요.",
          ];
      offer(
        isLocalModel(job.model) ? "localGeneration" : "cloudGeneration",
        title,
        description,
      );
    },
    [offer],
  );

  /**
   * 최상위 댓글을 단 직후에 부른다. 서버는 그 댓글에 답글이 달리면 작성자에게 알린다(commentService).
   * 답글을 단 사람에게는 이후 알림이 가지 않으므로 답글 작성에서는 부르지 않는다.
   */
  const offerForComment = useCallback(() => {
    offer(
      "comment",
      "답글이 달리면 알려드릴까요?",
      "브라우저 알림을 켜 두면 내 댓글에 답글이 달리거나, 내 이미지에 좋아요·댓글이 달리면 알려드려요.",
    );
  }, [offer]);

  return { offerForJob, offerForComment };
}
