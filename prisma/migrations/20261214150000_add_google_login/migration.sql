-- AlterTable
ALTER TABLE `User` ADD COLUMN `googleId` VARCHAR(191) NULL,
    MODIFY `provider` ENUM('local', 'kakao', 'google') NOT NULL DEFAULT 'local';

-- CreateIndex
CREATE UNIQUE INDEX `User_googleId_key` ON `User`(`googleId`);
