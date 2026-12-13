-- AlterTable
-- 관리자 "프롬프트 보정" 스위치. 옛 translateEnabled 컬럼은 배포 중 옛 프로세스가 읽으므로 이번에는 지우지 않는다.
ALTER TABLE `llm_settings` ADD COLUMN `promptEnhanceEnabled` BOOLEAN NOT NULL DEFAULT true;
