-- 크레딧 원장. 기존 계정의 잔액은 여기서 옮기지 않는다(기초 잔액 행을 만들지 않는다).
-- 배포는 이 마이그레이션을 빌드·재시작보다 먼저 돌리므로, 여기서 잔액을 찍으면 새 코드가 뜨기 전까지
-- 옛 코드가 원장 없이 바꾼 차감·환불만큼 원장과 잔액이 어긋난다. 그래서 새 코드가 계정마다 처음 크레딧을
-- 바꿀 때 그 직전 잔액(그 틈의 변경까지 포함)을 기초 잔액(OPENING_BALANCE) 행으로 남긴다.
-- creditLedgerStartedAt이 그 표시다. 자세한 내용은 docs/credits.md.

-- AlterTable
ALTER TABLE `User` ADD COLUMN `creditLedgerStartedAt` DATETIME(3) NULL;

-- CreateTable
CREATE TABLE `CreditTransaction` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `userId` INTEGER NOT NULL,
    `type` ENUM('OPENING_BALANCE', 'SIGNUP_BONUS', 'GENERATION_CHARGE', 'GENERATION_REFUND', 'ATTENDANCE_REWARD', 'ADMIN_ADJUSTMENT', 'WITHDRAWAL_FORFEIT') NOT NULL,
    `amount` INTEGER NOT NULL,
    `balanceAfter` INTEGER NOT NULL,
    `imageJobId` INTEGER NULL,
    `attendanceCheckInId` INTEGER NULL,
    `adminId` INTEGER NULL,
    `memo` VARCHAR(255) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `CreditTransaction_attendanceCheckInId_key`(`attendanceCheckInId`),
    INDEX `CreditTransaction_userId_id_idx`(`userId`, `id`),
    INDEX `CreditTransaction_adminId_idx`(`adminId`),
    UNIQUE INDEX `CreditTransaction_imageJobId_type_key`(`imageJobId`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CreditTransaction` ADD CONSTRAINT `CreditTransaction_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CreditTransaction` ADD CONSTRAINT `CreditTransaction_imageJobId_fkey` FOREIGN KEY (`imageJobId`) REFERENCES `ImageJob`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CreditTransaction` ADD CONSTRAINT `CreditTransaction_attendanceCheckInId_fkey` FOREIGN KEY (`attendanceCheckInId`) REFERENCES `AttendanceCheckIn`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CreditTransaction` ADD CONSTRAINT `CreditTransaction_adminId_fkey` FOREIGN KEY (`adminId`) REFERENCES `User`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

