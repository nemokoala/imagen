import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { PrismaClient } from "@/lib/generated/prisma";
import { testDatabaseUrl } from "../../test/database";

// 테스트가 데이터를 넣는 DB. 서버(playwright.config.ts의 webServer)도 같은 주소를 본다.
// 주소를 직접 넘겨, 생성된 클라이언트가 루트 .env의 실제 DB를 읽지 않게 한다.
export const e2ePrisma = new PrismaClient({
  datasources: { db: { url: testDatabaseUrl("e2e") } },
});

/**
 * 이메일 인증을 마친 로컬 계정을 DB에 바로 만든다.
 * 회원가입 API는 인증 메일과 Discord 로그를 보내므로 거치지 않는다.
 * 계정은 전역 정리에서 DB와 함께 지워진다.
 */
export async function createVerifiedUser(password: string) {
  const suffix = randomUUID().slice(0, 8);

  return e2ePrisma.user.create({
    data: {
      email: `e2e-${suffix}@example.test`,
      nickname: `e2e-${suffix}`,
      password: await hash(password, 10),
      provider: "local",
      emailVerified: true,
    },
  });
}
