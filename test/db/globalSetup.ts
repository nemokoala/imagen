import { mkdirSync, rmSync } from "node:fs";
import {
  dropTestDatabase,
  resetTestDatabase,
  testDatabaseUrl,
} from "../database";
import { DB_TEST_UPLOAD_PATH } from "./uploadPath";

/** db 프로젝트를 돌리기 전에 imagen_test와 업로드 폴더를 새로 만들고, 모두 끝나면 지운다. */
export default function setup() {
  const databaseUrl = testDatabaseUrl("test");
  resetTestDatabase(databaseUrl);

  rmSync(DB_TEST_UPLOAD_PATH, { recursive: true, force: true });
  mkdirSync(DB_TEST_UPLOAD_PATH, { recursive: true });

  return () => {
    dropTestDatabase(databaseUrl);
    rmSync(DB_TEST_UPLOAD_PATH, { recursive: true, force: true });
  };
}
