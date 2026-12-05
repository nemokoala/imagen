import {
  dropTestDatabase,
  resetTestDatabase,
  testDatabaseUrl,
} from "../database";

/** db 프로젝트를 돌리기 전에 imagen_test를 새로 만들고, 모두 끝나면 지운다. */
export default function setup() {
  const databaseUrl = testDatabaseUrl("test");
  resetTestDatabase(databaseUrl);

  return () => dropTestDatabase(databaseUrl);
}
