import { NextResponse } from "next/server";
import { ApiError } from "./AppError";
import { discordService } from "../services/logs/logService";

// 동시에 들어온 트랜잭션이 서로의 잠금을 기다리면 MySQL이 한쪽을 데드락(1213)으로 되돌리고,
// Prisma는 P2034를 던진다(예: 회원 탈퇴와 생성 접수가 겹칠 때). 상태는 어긋나지 않고 다시 하면 되는
// 오류라 500 대신 409로 알린다. Next 개발 서버에서는 Prisma 모듈 인스턴스가 따로 생겨
// instanceof가 false일 수 있으므로 코드 값으로 판별한다.
const isTransactionConflict = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: unknown }).code === "P2034";

export function errorHandler(error: unknown) {
  console.error("API 에러:", error);
  // 비동기 호출이지만 에러 핸들러이므로 await 없이 호출 (fire-and-forget)
  // discordService 내부에서 이미 에러를 처리하므로 .catch() 불필요
  if (
    process.env.NODE_ENV === "production" &&
    error instanceof ApiError &&
    error.statusCode !== 401
  ) {
    discordService.sendError(
      error instanceof Error ? error.message : "Unknown error",
    );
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
