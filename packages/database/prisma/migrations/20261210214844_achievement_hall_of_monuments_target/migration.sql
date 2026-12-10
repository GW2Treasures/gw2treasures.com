-- AlterTable
ALTER TABLE "Achievement" ADD COLUMN     "hallOfMonumentsTargetId" INTEGER;

-- CreateIndex
CREATE INDEX "Achievement_hallOfMonumentsTargetId_idx" ON "Achievement"("hallOfMonumentsTargetId");

-- AddForeignKey
ALTER TABLE "Achievement" ADD CONSTRAINT "Achievement_hallOfMonumentsTargetId_fkey" FOREIGN KEY ("hallOfMonumentsTargetId") REFERENCES "Achievement"("id") ON DELETE SET NULL ON UPDATE CASCADE;
