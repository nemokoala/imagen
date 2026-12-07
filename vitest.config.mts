import { tmpdir } from "node:os";
import { join } from "node:path";
import { defineConfig } from "vitest/config";

// 이 레포는 "type": "module"이 아니어서 .ts 설정은 Vite가 CommonJS로 읽는다. 그래서 .mts로 두고,
// 같은 이유로 로컬 .ts 파일을 import하지 않는다(테스트 DB 주소는 test/db/setup.ts가 넣는다).

const COMMON_EXCLUDE = [
  "**/node_modules/**",
  "**/.git/**",
  // .next/standalone에 소스 사본이 들어간다.
  ".next/**",
  ".claude/worktrees/**",
  "lib/generated/**",
  // Playwright가 돌린다.
  "e2e/**",
];

// 테스트가 닿으면 안 되는 서버의 주소. 1번 포트는 열려 있지 않아 바로 연결이 거부된다.
const CLOSED_URL = "http://127.0.0.1:1";

/**
 * 두 프로젝트에 공통으로 넣는 환경 변수. Vitest는 .env.local을 process.env에 넣지 않지만,
 * 값이 비면 코드가 기본값(127.0.0.1:8188 = 이 PC의 실제 ComfyUI 등)으로 붙는 곳이 있어 닫힌 주소로 덮는다.
 * 모듈을 불러올 때 읽는 IMAGE_JOB_* 값도 셸 환경과 상관없이 고정한다.
 */
const SAFE_ENV = {
  COMFYUI_URL: CLOSED_URL,
  STABLE_DIFFUSION_API_URL: CLOSED_URL,
  OLLAMA_API_URL: CLOSED_URL,
  OPENAI_BASE_URL: CLOSED_URL,
  GOOGLE_GEMINI_BASE_URL: CLOSED_URL,
  OPENAI_API_KEY: "",
  GEMINI_API_KEY: "",
  TYPESAFE_API_KEY: "",
  STABLE_DIFFUSION_API_KEY: "",
  DISCORD_NORMAL_URL: "",
  DISCORD_ERROR_URL: "",
  NEXT_PUBLIC_SENTRY_DSN: "",
  SENTRY_AUTH_TOKEN: "",
  MAIL_HOST: "",
  MAIL_USER: "",
  MAIL_PASSWORD: "",
  FIREBASE_PROJECT_ID: "",
  FIREBASE_CLIENT_EMAIL: "",
  FIREBASE_PRIVATE_KEY: "",
  JWT_SECRET: "vitest-only-jwt-secret",
  IMAGE_JOB_WORKER_ENABLED: "false",
  IMAGE_JOB_TTL_HOURS: "72",
  IMAGE_JOB_MAX_PER_USER: "5",
  IMAGE_JOB_MAX_TOTAL: "100",
  IMAGE_JOB_MAX_ATTEMPTS: "3",
};

// 단위 테스트가 실수로 DB에 닿으면 실제 imagen DB 대신 닫힌 주소로 가서 바로 실패하게 한다.
// 생성된 Prisma 클라이언트는 루트 .env(실제 DB)를 읽지만, 이미 있는 환경 변수는 덮지 않는다.
const UNREACHABLE_DATABASE_URL =
  "mysql://unit@127.0.0.1:1/unit_tests_must_not_use_db";

export default defineConfig({
  resolve: {
    // tsconfig의 "@/*" 경로 별칭
    tsconfigPaths: true,
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["**/*.test.ts"],
          exclude: [...COMMON_EXCLUDE, "**/*.db.test.ts"],
          environment: "node",
          env: {
            ...SAFE_ENV,
            DATABASE_URL: UNREACHABLE_DATABASE_URL,
            // 파일을 쓰는 테스트는 저마다 임시 폴더를 만든다. 이 값은 실제 ./uploads로 새지 않게 하는 안전장치다.
            UPLOAD_PATH: join(tmpdir(), "imagegen-unit-uploads"),
          },
        },
      },
      {
        extends: true,
        test: {
          name: "db",
          include: ["**/*.db.test.ts"],
          exclude: COMMON_EXCLUDE,
          environment: "node",
          // DATABASE_URL·UPLOAD_PATH는 test/db/setup.ts가 넣는다.
          env: SAFE_ENV,
          globalSetup: ["test/db/globalSetup.ts"],
          setupFiles: ["test/db/setup.ts"],
          // 테스트 DB 하나를 함께 쓰므로 파일을 동시에 돌리지 않는다.
          fileParallelism: false,
          testTimeout: 30_000,
          hookTimeout: 30_000,
        },
      },
    ],
  },
});
