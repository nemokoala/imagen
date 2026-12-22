import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { findMiscasedTables, schemaTables } from "./migrationTables";

const PRISMA_DIR = join(__dirname, "..", "prisma");

/** 이 검사가 생기기 전에 배포한 마이그레이션. 이미 적용한 파일은 고치지 않는다. 여기에 더 넣지 않는다. */
const ALREADY_DEPLOYED = [
  "20251202091122_add_kakao_login",
  "20251207160458_add_user_role_and_enum",
  "20260131143042_add_translated_prompt",
  "20260208075800_add_fcm_token",
  "20260314170718_add_ratio",
];

describe("findMiscasedTables", () => {
  const tables = ["User", "ImageJob", "credit_settings"];

  test.each([
    ["ALTER TABLE `user` ADD COLUMN `x` INT;", ["user → User"]],
    ["CREATE TABLE `imagejob` (`id` INT);", ["imagejob → ImageJob"]],
    [
      "DROP TABLE IF EXISTS `Credit_Settings`;",
      ["Credit_Settings → credit_settings"],
    ],
    ["CREATE INDEX `i` ON `imagejob`(`id`);", ["imagejob → ImageJob"]],
    [
      "ALTER TABLE `ImageJob` ADD CONSTRAINT `f` FOREIGN KEY (`userId`) REFERENCES `user`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;",
      ["user → User"],
    ],
    ["UPDATE user SET x = 1;", ["user → User"]],
    [
      "INSERT INTO `imagejob` (`a`) SELECT `a` FROM `user`;",
      ["imagejob → ImageJob", "user → User"],
    ],
  ])("틀린 대소문자를 찾는다: %s", (sql, expected) => {
    expect(findMiscasedTables(sql, tables)).toEqual(expected);
  });

  test.each([
    "ALTER TABLE `User` ADD COLUMN `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user';",
    "ALTER TABLE `credit_settings` ADD COLUMN `x` INT;",
    "-- ALTER TABLE `user`\n/* You are about to alter the `user` table on `user` */\nSELECT 1;",
    "DROP TABLE `oldtable`;",
  ])("맞는 이름·주석·모르는 테이블은 넘긴다: %s", (sql) => {
    expect(findMiscasedTables(sql, tables)).toEqual([]);
  });
});

test("schemaTables는 @@map 이름을 먼저 쓴다", () => {
  expect(
    schemaTables(
      'model User {\n  id Int\n}\n\nmodel CreditSettings {\n  id Int\n\n  @@map("credit_settings")\n}\n',
    ),
  ).toEqual(["User", "credit_settings"]);
});

test("schemaTables는 Prisma가 만드는 다대다 조인 테이블을 넣는다", () => {
  const schema = `model Post {
  id     Int   @id
  tags   Tag[]
  likers User[] @relation("Likes")
  author User   @relation("Author", fields: [authorId], references: [id])
}

model Tag {
  id    Int    @id
  posts Post[]
}

model User {
  id        Int    @id
  liked     Post[] @relation("Likes")
  written   Post[] @relation("Author")
  followers User[] @relation(name: "Follows")
  following User[] @relation(name: "Follows")
}
`;
  // Author는 한쪽이 목록이 아니라 외래 키로 잇는다. 조인 테이블이 없다.
  expect(schemaTables(schema)).toEqual([
    "Post",
    "Tag",
    "User",
    "_PostToTag",
    "_Likes",
    "_Follows",
  ]);
});

test("실제 스키마의 조인 테이블도 검사한다", () => {
  const tables = schemaTables(
    readFileSync(join(PRISMA_DIR, "schema.prisma"), "utf8"),
  );
  expect(
    findMiscasedTables("DROP TABLE `_categorytogeneratedimage`;", tables),
  ).toEqual(["_categorytogeneratedimage → _CategoryToGeneratedImage"]);
});

test("새 마이그레이션의 테이블명은 Prisma 모델명과 대소문자까지 같다", () => {
  const tables = schemaTables(
    readFileSync(join(PRISMA_DIR, "schema.prisma"), "utf8"),
  );
  const miscased = readdirSync(join(PRISMA_DIR, "migrations"))
    .filter((dir) => {
      const file = join(PRISMA_DIR, "migrations", dir, "migration.sql");
      return (
        existsSync(file) &&
        findMiscasedTables(readFileSync(file, "utf8"), tables).length > 0
      );
    })
    .sort();
  expect(
    miscased,
    "운영 MySQL은 테이블명 대소문자를 구분한다. SQL의 테이블명을 모델명과 똑같이 고친다",
  ).toEqual(ALREADY_DEPLOYED);
});
