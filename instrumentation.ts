import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;

  // 워커를 끈 프로세스에서도 오류는 받아야 하므로 워커 설정보다 먼저 켠다.
  await import("./sentry.server.config");

  // 같은 DB를 쓰는 프로세스가 여럿이면 하나만 켠다.
  if (process.env.IMAGE_JOB_WORKER_ENABLED === "false") return;

  const { imageJobWorker } =
    await import("@/lib/services/image/jobs/imageJobWorker");
  imageJobWorker.start();
}

// 서버 컴포넌트 렌더링·서버 액션·proxy에서 잡히지 않은 오류를 Next가 넘겨준다.
// API 라우트는 오류를 직접 잡으므로 여기에 닿지 않고, errorHandler가 따로 보낸다.
export const onRequestError = Sentry.captureRequestError;
