/*
  Warnings:

  - You are about to drop the column `bitsItemIds` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `bitsMiniIds` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `bitsSkinIds` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `rewardsItemIds` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the column `rewardsTitleIds` on the `Achievement` table. All the data in the column will be lost.
  - You are about to drop the `_bits_item` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_bits_mini` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_bits_skin` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_rewards_item` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_rewards_title` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "AchievementBitType" AS ENUM ('Item', 'Skin', 'Minipet');

-- CreateEnum
CREATE TYPE "AchievementRewardType" AS ENUM ('Item', 'Title');

-- DropForeignKey
ALTER TABLE "_bits_item" DROP CONSTRAINT "_bits_item_A_fkey";

-- DropForeignKey
ALTER TABLE "_bits_item" DROP CONSTRAINT "_bits_item_B_fkey";

-- DropForeignKey
ALTER TABLE "_bits_mini" DROP CONSTRAINT "_bits_mini_A_fkey";

-- DropForeignKey
ALTER TABLE "_bits_mini" DROP CONSTRAINT "_bits_mini_B_fkey";

-- DropForeignKey
ALTER TABLE "_bits_skin" DROP CONSTRAINT "_bits_skin_A_fkey";

-- DropForeignKey
ALTER TABLE "_bits_skin" DROP CONSTRAINT "_bits_skin_B_fkey";

-- DropForeignKey
ALTER TABLE "_rewards_item" DROP CONSTRAINT "_rewards_item_A_fkey";

-- DropForeignKey
ALTER TABLE "_rewards_item" DROP CONSTRAINT "_rewards_item_B_fkey";

-- DropForeignKey
ALTER TABLE "_rewards_title" DROP CONSTRAINT "_rewards_title_A_fkey";

-- DropForeignKey
ALTER TABLE "_rewards_title" DROP CONSTRAINT "_rewards_title_B_fkey";

-- AlterTable
ALTER TABLE "Achievement" DROP COLUMN "bitsItemIds",
DROP COLUMN "bitsMiniIds",
DROP COLUMN "bitsSkinIds",
DROP COLUMN "rewardsItemIds",
DROP COLUMN "rewardsTitleIds";

-- DropTable
DROP TABLE "_bits_item";

-- DropTable
DROP TABLE "_bits_mini";

-- DropTable
DROP TABLE "_bits_skin";

-- DropTable
DROP TABLE "_rewards_item";

-- DropTable
DROP TABLE "_rewards_title";

-- CreateTable
CREATE TABLE "AchievementBit" (
    "achievementId" INTEGER NOT NULL,
    "index" INTEGER NOT NULL,
    "type" "AchievementBitType" NOT NULL,
    "rawId" INTEGER NOT NULL,
    "text_de" TEXT,
    "text_en" TEXT,
    "text_es" TEXT,
    "text_fr" TEXT,
    "itemId" INTEGER,
    "skinId" INTEGER,
    "miniId" INTEGER,

    CONSTRAINT "AchievementBit_pkey" PRIMARY KEY ("achievementId","index")
);

-- CreateTable
CREATE TABLE "AchievementReward" (
    "achievementId" INTEGER NOT NULL,
    "index" INTEGER NOT NULL,
    "type" "AchievementRewardType" NOT NULL,
    "rawId" INTEGER NOT NULL,
    "count" INTEGER,
    "itemId" INTEGER,
    "titleId" INTEGER,

    CONSTRAINT "AchievementReward_pkey" PRIMARY KEY ("achievementId","index")
);

-- CreateIndex
CREATE INDEX "AchievementBit_type_rawId_idx" ON "AchievementBit"("type", "rawId");

-- CreateIndex
CREATE INDEX "AchievementBit_itemId_idx" ON "AchievementBit"("itemId");

-- CreateIndex
CREATE INDEX "AchievementBit_skinId_idx" ON "AchievementBit"("skinId");

-- CreateIndex
CREATE INDEX "AchievementBit_miniId_idx" ON "AchievementBit"("miniId");

-- CreateIndex
CREATE INDEX "AchievementReward_type_rawId_idx" ON "AchievementReward"("type", "rawId");

-- CreateIndex
CREATE INDEX "AchievementReward_itemId_idx" ON "AchievementReward"("itemId");

-- CreateIndex
CREATE INDEX "AchievementReward_titleId_idx" ON "AchievementReward"("titleId");

-- AddForeignKey
ALTER TABLE "AchievementBit" ADD CONSTRAINT "AchievementBit_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementBit" ADD CONSTRAINT "AchievementBit_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementBit" ADD CONSTRAINT "AchievementBit_skinId_fkey" FOREIGN KEY ("skinId") REFERENCES "Skin"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementBit" ADD CONSTRAINT "AchievementBit_miniId_fkey" FOREIGN KEY ("miniId") REFERENCES "Mini"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementReward" ADD CONSTRAINT "AchievementReward_achievementId_fkey" FOREIGN KEY ("achievementId") REFERENCES "Achievement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementReward" ADD CONSTRAINT "AchievementReward_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AchievementReward" ADD CONSTRAINT "AchievementReward_titleId_fkey" FOREIGN KEY ("titleId") REFERENCES "Title"("id") ON DELETE SET NULL ON UPDATE CASCADE;
