import { afterAll } from "vitest";
import { assertTestDatabaseUrl, testDatabaseUrl } from "../database";
import { DB_TEST_UPLOAD_PATH } from "./uploadPath";

// 테스트 파일이 @/lib/prisma를 불러오기 전에 실행된다. 여기서 주소를 넣지 않으면
// 생성된 Prisma 클라이언트가 루트 .env의 실제 DB(imagen)를 읽는다.
process.env.DATABASE_URL = testDatabaseUrl("test");
assertTestDatabaseUrl(process.env.DATABASE_URL);
process.env.UPLOAD_PATH = DB_TEST_UPLOAD_PATH;

// 테스트 파일마다 Prisma 클라이언트가 새로 생기므로 파일이 끝날 때 연결을 닫는다.
afterAll(async () => {
  const { prisma } = await import("@/lib/prisma");
  await prisma.$disconnect();
});
