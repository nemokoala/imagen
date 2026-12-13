import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseEnv } from "node:util";

// 테스트 DB 주소를 만들고 지우는 곳을 이 파일 하나로 모은다.
// 루트 .env와 .env.local의 DATABASE_URL은 실제 개발 DB(imagen)다. 로컬 imagen에 작업이 들어가면
// 워커가 실제 GPU로 생성을 돌리므로, DB를 만들거나 지우는 명령은 모두 assertTestDatabaseUrl을 거친다.

export type TestDatabaseKind = "test" | "e2e";

const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);
const TEST_DATABASE_NAME = /_(test|e2e)$/;

/**
 * 테스트 DB 주소가 이 PC의 테스트 전용 DB인지 확인한다.
 * 오류 메시지에는 비밀번호가 든 주소 대신 DB 이름과 호스트만 적는다.
 */
export function assertTestDatabaseUrl(
  databaseUrl: string | undefined,
): asserts databaseUrl is string {
  if (!databaseUrl) {
    throw new Error("테스트 DB 주소(DATABASE_URL)가 비어 있습니다.");
  }

  let url: URL;
  try {
    url = new URL(databaseUrl);
  } catch {
    throw new Error("테스트 DB 주소(DATABASE_URL)를 해석하지 못했습니다.");
  }

  const name = decodeURIComponent(url.pathname.slice(1));
  if (!TEST_DATABASE_NAME.test(name)) {
    throw new Error(
      `테스트 DB가 아닙니다: "${name}". DB 이름이 _test 또는 _e2e로 끝나야 합니다.`,
    );
  }
  // 운영 DB 서버에는 테스트 DB도 만들지 않는다.
  if (!LOCAL_HOSTS.has(url.hostname)) {
    throw new Error(
      `테스트 DB는 이 PC의 MySQL에만 만듭니다. 호스트: "${url.hostname}"`,
    );
  }
}

/**
 * .env.local의 DATABASE_URL에서 DB 이름만 바꾼 테스트 DB 주소를 돌려준다.
 * 계정·호스트를 새 파일에 적지 않으려고 개발용 주소를 그대로 빌려 쓴다.
 * imagen → imagen_test(Vitest db 프로젝트), imagen_e2e(Playwright)
 */
export function testDatabaseUrl(kind: TestDatabaseKind): string {
  const envPath = join(process.cwd(), ".env.local");
  if (!existsSync(envPath)) {
    throw new Error(
      ".env.local이 없어 테스트 DB 주소를 만들 수 없습니다. 레포 루트에서 npm 스크립트로 실행하세요.",
    );
  }

  const baseUrl = parseEnv(readFileSync(envPath, "utf8")).DATABASE_URL;
  if (!baseUrl) {
    throw new Error(".env.local에 DATABASE_URL이 없습니다.");
  }

  const url = new URL(baseUrl);
  url.pathname = `/${url.pathname.slice(1)}_${kind}`;
  const databaseUrl = url.toString();

  assertTestDatabaseUrl(databaseUrl);
  return databaseUrl;
}

/** Prisma CLI를 테스트 DB 주소로 실행한다. 셸을 거치지 않으려고 node로 CLI 파일을 직접 부른다. */
function runPrisma(databaseUrl: string, args: string[], input?: string) {
  assertTestDatabaseUrl(databaseUrl);

  execFileSync(
    process.execPath,
    [
      join(process.cwd(), "node_modules", "prisma", "build", "index.js"),
      ...args,
    ],
    {
      // Prisma CLI도 루트 .env를 읽지만, 이미 있는 환경 변수는 덮지 않는다.
      env: { ...process.env, DATABASE_URL: databaseUrl },
      input,
      stdio: "pipe",
    },
  );
}

/**
 * 테스트 DB를 지우고 다시 만든 뒤 마이그레이션을 모두 적용한다.
 * 지난 실행이 중간에 멈춰 남긴 행도 함께 사라진다.
 * migrate reset은 Prisma 6.19부터 AI 에이전트(Claude Code·Codex 등)가 실행하면 거부하므로 쓰지 않는다.
 */
export function resetTestDatabase(databaseUrl: string) {
  dropTestDatabase(databaseUrl);
  // migrate deploy는 DB가 없으면 만든다.
  runPrisma(databaseUrl, ["migrate", "deploy"]);
}

/** 테스트가 끝나면 DB를 통째로 지운다. 테스트가 만든 계정·행·작업이 하나도 남지 않는다. */
export function dropTestDatabase(databaseUrl: string) {
  assertTestDatabaseUrl(databaseUrl);
  const name = decodeURIComponent(new URL(databaseUrl).pathname.slice(1));

  try {
    runPrisma(
      databaseUrl,
      ["db", "execute", "--stdin", "--schema", "prisma/schema.prisma"],
      `DROP DATABASE IF EXISTS \`${name}\`;`,
    );
  } catch (error) {
    // db execute는 대상 DB에 먼저 접속해 DB가 없으면 P1003으로 실패한다. 지울 것이 없으니 정상이다.
    if (String((error as { stderr?: unknown }).stderr).includes("P1003")) {
      return;
    }
    throw error;
  }
}
