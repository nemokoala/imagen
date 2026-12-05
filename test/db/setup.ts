import { assertTestDatabaseUrl, testDatabaseUrl } from "../database";

// 테스트 파일이 @/lib/prisma를 불러오기 전에 실행된다. 여기서 주소를 넣지 않으면
// 생성된 Prisma 클라이언트가 루트 .env의 실제 DB(imagen)를 읽는다.
process.env.DATABASE_URL = testDatabaseUrl("test");
assertTestDatabaseUrl(process.env.DATABASE_URL);
