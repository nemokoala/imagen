import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
import { REQUEST_BODY_ERROR_CODES } from "@/constants/http.constants";
import { ApiError } from "./AppError";
import { discordService } from "../services/logs/logService";
import { withSentryLink } from "../sentry/eventLink";

// 동시에 들어온 트랜잭션이 서로의 잠금을 기다리면 MySQL이 한쪽을 데드락(1213)으로 되돌리고,
// Prisma는 P2034를 던진다(예: 회원 탈퇴와 생성 접수가 겹칠 때). 상태는 어긋나지 않고 다시 하면 되는
// 오류라 500 대신 409로 알린다. Next 개발 서버에서는 Prisma 모듈 인스턴스가 따로 생겨
// instanceof가 false일 수 있으므로 코드 값으로 판별한다.
const isTransactionConflict = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2034";

/**
 * 버그로 볼 오류면 Sentry로 보내고 이벤트 ID를 돌려준다. 보내지 않았으면 undefined.
 *
 * API 라우트는 오류를 모두 잡아 JSON으로 돌려주므로 Next의 onRequestError(instrumentation.ts)에
 * 닿지 않는다. 그래서 errorHandler와, 오류를 잡아 리다이렉트로 끝내는 라우트(카카오 콜백)가 직접 부른다.
 * 사용자가 고칠 수 있는 4xx와 다시 하면 되는 P2034는 버그가 아니라서 보내지 않는다.
 */
export function captureUnexpectedError(error: unknown): string | undefined {
  const unexpected =
    error instanceof ApiError
      ? error.statusCode >= 500
      : !isTransactionConflict(error);
  return unexpected ? Sentry.captureException(error) : undefined;
}

const REQUEST_BODY_ERROR_CODE_LIST: readonly string[] = Object.values(
  REQUEST_BODY_ERROR_CODES,
);

// Discord 에러 채널에 보낼 문구. 보내지 않을 오류면 null.
// 401은 로그인 만료라 평상시 상태이고, P2034는 다시 하면 되는 오류다.
// 본문 형식 오류(REQUEST_BODY_ERROR_CODES)는 누구나 반복해 보낼 수 있어 알리지 않고, 다른 4xx는 그대로 알린다.
// 원인을 알 수 없는 오류는 종류만 보낸다. 메시지가 입력값을 담을 수 있고(Prisma 검증 오류는 쿼리 인자를
// 그대로 찍는다) 길이도 제각각이라 Discord 한도(2000자)를 넘길 수 있다. 자세한 내용은 Sentry 링크에서 본다.
const toDiscordMessage = (error: unknown): string | null => {
  if (error instanceof ApiError) {
    if (error.statusCode === 401) return null;
    if (error.code && REQUEST_BODY_ERROR_CODE_LIST.includes(error.code)) {
      return null;
    }
    return error.message;
  }
  if (isTransactionConflict(error)) return null;
  const kind = error instanceof Error ? error.name : typeof error;
  return `서버 오류(500): ${kind}`;
};

export function errorHandler(error: unknown) {
  console.error("API 에러:", error);
  const sentryEventId = captureUnexpectedError(error);
  // 비동기 호출이지만 에러 핸들러이므로 await 없이 호출 (fire-and-forget)
  // discordService 내부에서 이미 에러를 처리하므로 .catch() 불필요
  const discordMessage =
    process.env.NODE_ENV === "production" ? toDiscordMessage(error) : null;
  if (discordMessage) {
    // Sentry로 보낸 오류면 그 이벤트를 여는 링크를 붙인다(무료 요금제는 Sentry가 Discord로 직접 알리지 못한다).
    discordService.sendError(withSentryLink(discordMessage, sentryEventId));
  }

  if (error instanceof ApiError) {
    return NextResponse.json(
      { message: error.message, code: error.code },
      { status: error.statusCode },
    );
  }

  if (isTransactionConflict(error)) {
    return NextResponse.json(
      {
        message: "요청이 겹쳐 처리하지 못했습니다. 잠시 후 다시 시도해주세요.",
        code: "TRANSACTION_CONFLICT",
      },
      { status: 409 },
    );
  }

  return NextResponse.json(
    { message: "서버 에러가 발생했습니다." },
    { status: 500 },
  );
}
