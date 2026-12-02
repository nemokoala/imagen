-- 클라우드 모델(외부 API) 전체 하루 생성 한도. NULL이면 제한 없음.
-- AlterTable
ALTER TABLE `credit_settings` ADD COLUMN `cloudDailyLimit` INTEGER NULL DEFAULT 5;
