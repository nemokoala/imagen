-- AlterTable
-- 가입 동의 기록. 이 기능 전에 가입한 계정과, 배포 중 옛 프로세스가 만드는 계정은 비어 있으므로 NULL을 허용한다.
ALTER TABLE `User` ADD COLUMN `emailNoticeAgreedAt` DATETIME(3) NULL,
    ADD COLUMN `termsAgreedAt` DATETIME(3) NULL,
    ADD COLUMN `termsVersion` VARCHAR(20) NULL;
