import * as Sentry from "@sentry/nextjs";
import { NextResponse } from "next/server";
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

// API 라우트는 오류를 모두 잡아 JSON으로 돌려주므로 Next의 onRequestError(instrumentation.ts)에
// 닿지 않는다. 그래서 여기서 직접 Sentry로 보낸다. 사용자가 고칠 수 있는 4xx와
// 다시 하면 되는 P2034는 버그가 아니라서 보내지 않는다.
const shouldReportToSentry = (error: unknown): boolean => {
  if (error instanceof ApiError) return error.statusCode >= 500;
  return !isTransactionConflict(error);
};

// 원인을 알 수 없는 오류의 메시지(Prisma 검증 오류 등)는 길다. Discord는 2000자를 넘으면 거절하므로
// 앞부분만 보내고 자세한 내용은 Sentry 링크에서 본다.
const UNKNOWN_ERROR_MESSAGE_LIMIT = 300;

// Discord 에러 채널에 보낼 문구. 보내지 않을 오류면 null.
// 401은 로그인 만료라 평상시 상태이고, P2034는 다시 하면 되는 오류다.
const toDiscordMessage = (error: unknown): string | null => {
  if (error instanceof ApiError) {
    return error.statusCode === 401 ? null : error.message;
  }
  if (isTransactionConflict(error)) return null;
  const detail =
    error instanceof Error ? `${error.name}: ${error.message}` : String(error);
  return `서버 오류(500): ${detail.slice(0, UNKNOWN_ERROR_MESSAGE_LIMIT)}`;
};

export function errorHandler(error: unknown) {
  console.error("API 에러:", error);
  const sentryEventId = shouldReportToSentry(error)
    ? Sentry.captureException(error)
    : undefined;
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
