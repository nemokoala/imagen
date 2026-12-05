import { mkdirSync, rmSync } from "node:fs";
import {
  dropTestDatabase,
  resetTestDatabase,
  testDatabaseUrl,
} from "../test/database";
import { E2E_UPLOAD_PATH } from "./env";

/**
 * imagen_e2e를 새로 만들고, 끝나면 DB와 업로드 폴더를 지운다(돌려준 함수가 전역 정리다).
 * Playwright는 webServer를 이 함수보다 먼저 띄운다. 그래서 서버 준비 확인은
 * DB를 쓰지 않는 /robots.txt로 하고(playwright.config.ts), DB는 여기서 만든다.
 */
export default function globalSetup() {
  const databaseUrl = testDatabaseUrl("e2e");
  resetTestDatabase(databaseUrl);

  rmSync(E2E_UPLOAD_PATH, { recursive: true, force: true });
  mkdirSync(E2E_UPLOAD_PATH, { recursive: true });

  return () => {
    dropTestDatabase(databaseUrl);
    rmSync(E2E_UPLOAD_PATH, { recursive: true, force: true });
  };
}
