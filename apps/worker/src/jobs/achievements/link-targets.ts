import type { PrismaTransaction } from '../../db';
import { reconcileHallOfMonuments } from './hall-of-monuments';

/** Link unresolved rows when their targets have been imported. */
export async function reconcileAchievementTargets(db: PrismaTransaction) {
  await db.$executeRaw`
    UPDATE "AchievementBit" AS b SET "itemId" = i.id
    FROM "Item" AS i
    WHERE b.type = 'Item' AND b."itemId" IS NULL AND b."rawId" = i.id`;
  await db.$executeRaw`
    UPDATE "AchievementBit" AS b SET "skinId" = s.id
    FROM "Skin" AS s
    WHERE b.type = 'Skin' AND b."skinId" IS NULL AND b."rawId" = s.id`;
  await db.$executeRaw`
    UPDATE "AchievementBit" AS b SET "miniId" = m.id
    FROM "Mini" AS m
    WHERE b.type = 'Minipet' AND b."miniId" IS NULL AND b."rawId" = m.id`;
  await db.$executeRaw`
    UPDATE "AchievementReward" AS r SET "itemId" = i.id
    FROM "Item" AS i
    WHERE r.type = 'Item' AND r."itemId" IS NULL AND r."rawId" = i.id`;
  await db.$executeRaw`
    UPDATE "AchievementReward" AS r SET "titleId" = t.id
    FROM "Title" AS t
    WHERE r.type = 'Title' AND r."titleId" IS NULL AND r."rawId" = t.id`;
  await reconcileHallOfMonuments(db);
}
