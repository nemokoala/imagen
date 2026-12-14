import { tmpdir } from "node:os";
import { join } from "node:path";
import { testDatabaseUrl } from "../test/database";

export const E2E_PORT = 3100;
// localhost 쿠키는 포트와 상관없이 개발 서버 세션과 섞이므로 다른 호스트로 띄운다.
export const E2E_BASE_URL = `http://127.0.0.1:${E2E_PORT}`;
export const E2E_UPLOAD_PATH = join(tmpdir(), "imagegen-e2e-uploads");

// 테스트 서버가 닿으면 안 되는 서버의 주소. 1번 포트는 열려 있지 않아 바로 연결이 거부된다.
// 빈 값 대신 이 주소를 쓰는 이유: 비면 코드가 기본값(127.0.0.1:8188 등)으로 실제 AI 서버에 붙는 곳이 있다.
const CLOSED_URL = "http://127.0.0.1:1";

/**
 * E2E용 next dev에 넘길 환경 변수.
 * next dev는 .env·.env.development·.env.local을 스스로 읽지만 이미 있는 값은 덮지 않는다.
 * 그래서 세 파일에 있는 키를 모두 여기서 테스트 값이나 빈 값으로 먼저 정한다.
 * 새 환경 변수를 추가하면 외부로 나가는지 보고 여기에도 넣는다.
 */
export function e2eServerEnv(): Record<string, string> {
  return {
    DATABASE_URL: testDatabaseUrl("e2e"),
    JWT_SECRET: "e2e-only-jwt-secret",
    UPLOAD_PATH: E2E_UPLOAD_PATH,
    UPLOADS_DIR: E2E_UPLOAD_PATH,
    NEXT_PUBLIC_BASE_URL: E2E_BASE_URL,
    NEXT_PUBLIC_API_URL: E2E_BASE_URL,

    // 생성 대기열 워커는 끈다. 대기열을 시험할 때는 가짜 ComfyUI를 띄우고 켠다.
    IMAGE_JOB_WORKER_ENABLED: "false",

    // AI 서버(집 GPU)
    COMFYUI_URL: CLOSED_URL,
    STABLE_DIFFUSION_API_URL: CLOSED_URL,
    STABLE_DIFFUSION_API_KEY: "",
    OLLAMA_API_URL: CLOSED_URL,

    // 클라우드 AI·JEV. 두 SDK는 *_BASE_URL을 읽는다.
    OPENAI_API_KEY: "",
    OPENAI_BASE_URL: CLOSED_URL,
    GEMINI_API_KEY: "",
    GOOGLE_GEMINI_BASE_URL: CLOSED_URL,
    TYPESAFE_API_KEY: "",

    // 로그·메일·푸시·소셜 로그인
    DISCORD_NORMAL_URL: "",
    DISCORD_ERROR_URL: "",
    NEXT_PUBLIC_SENTRY_DSN: "",
    SENTRY_AUTH_TOKEN: "",
    MAIL_HOST: "",
    MAIL_PORT: "",
    MAIL_SECURE: "",
    MAIL_USER: "",
    MAIL_PASSWORD: "",
    MAIL_FROM: "",
    NEXT_PUBLIC_VAPID_KEY: "",
    FIREBASE_PROJECT_ID: "",
    FIREBASE_CLIENT_EMAIL: "",
    FIREBASE_PRIVATE_KEY: "",
    KAKAO_CLIENT_ID: "",
    KAKAO_CLIENT_SECRET: "",
    KAKAO_REDIRECT_URI: "",
    GOOGLE_CLIENT_ID: "",
    GOOGLE_CLIENT_SECRET: "",
    GOOGLE_REDIRECT_URI: "",
  };
}
