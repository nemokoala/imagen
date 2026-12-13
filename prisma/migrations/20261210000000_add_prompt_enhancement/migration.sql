-- AlterTable
ALTER TABLE `GeneratedImage` ADD COLUMN `enhancedPrompt` TEXT NULL;

-- AlterTable
ALTER TABLE `ImageJob` ADD COLUMN `enhancePrompt` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `enhancedPrompt` TEXT NULL;
