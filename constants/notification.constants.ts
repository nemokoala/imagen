// 웹 푸시 권한 사전 안내(soft prompt).
// 브라우저 권한 창은 "차단"을 한 번 누르면 다시 물을 수 없으므로, 먼저 앱 안에서 묻고
// [알림 받기]를 누른 사용자에게만 브라우저 권한 창을 띄운다.

/** [나중에]를 누른 시각(ms)을 남기는 localStorage 키 */
export const PUSH_PROMPT_DISMISSED_AT_KEY =
  "notification.pushPromptDismissedAt";

/** [나중에]를 누른 뒤 다시 묻지 않는 기간(7일) */
export const PUSH_PROMPT_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

/** 연속으로 접수해도 안내 토스트가 겹쳐 쌓이지 않게 같은 id를 쓴다. */
export const PUSH_PROMPT_TOAST_ID = "push-permission-prompt";

/** 버튼을 읽고 고를 시간을 주려고 기본 토스트(4초)보다 길게 둔다. */
export const PUSH_PROMPT_TOAST_DURATION_MS = 15_000;

/** FCM 토큰 최대 길이. User.fcmToken 컬럼이 VARCHAR(191)이라 더 길면 저장할 수 없다. */
export const FCM_TOKEN_MAX_LENGTH = 191;
