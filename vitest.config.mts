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
          env: { DATABASE_URL: UNREACHABLE_DATABASE_URL },
        },
      },
      {
        extends: true,
        test: {
          name: "db",
          include: ["**/*.db.test.ts"],
          exclude: COMMON_EXCLUDE,
          environment: "node",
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
