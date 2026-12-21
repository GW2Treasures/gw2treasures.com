import type { Language } from '@gw2treasures/database';
import { database } from '@/lib/database';
import { linkProperties, linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import { cache } from '@/lib/cache';
import type { Item } from '@gw2api/types/data/item';
import { achievementTableRelation } from '@/components/Achievement/AchievementTable.data';

export const getItem = cache(async (id: number, language: Language) => {
  const db = await database();
  return db.item.findUnique({
    where: { id },
    include: {
      history: {
        include: { revision: { select: { id: true, buildId: true, hash: true, type: true, createdAt: true, description: true, language: true }}},
        where: { revision: { language }},
        orderBy: { revision: { createdAt: 'desc' }}
      },
      icon: true,
      unlocksSkin: { select: { ...linkProperties, weight: true, type: true, subtype: true, unlocks: true, achievementBits: achievementTableRelation }},
      unlocksMinis: { select: { ...linkPropertiesWithoutRarity, unlocks: true, achievementBits: achievementTableRelation }},
      unlocksGuildUpgrade: { select: linkPropertiesWithoutRarity },
      recipeOutput: { include: { ingredients: { include: { item: { select: linkProperties }, currency: { select: linkPropertiesWithoutRarity }, guildUpgrade: { select: linkPropertiesWithoutRarity }}}, unlockedByItems: { select: linkProperties }}},
      unlocksRecipe: { include: { ingredients: { include: { item: { select: linkProperties }, currency: { select: linkPropertiesWithoutRarity }, guildUpgrade: { select: linkPropertiesWithoutRarity }}}, unlockedByItems: { select: linkProperties }, outputItem: { select: linkProperties }}},
      achievementBits: achievementTableRelation,
      achievementRewards: achievementTableRelation,
      contains: { include: { contentItem: { select: { ...linkProperties, vendorValue: true, level: true, type: true, subtype: true }}}},
      containsCurrency: { include: { currency: { select: linkPropertiesWithoutRarity }}},
      wizardsVaultListings: { where: { removedFromApi: false }},
      mysticForgeIngredient: { include: { Recipe: { include: { itemIngredients: { include: { Item: { select: linkProperties }}}, outputItem: { select: linkProperties }}}}},
      mysticForgeRecipeOutput: { include: { itemIngredients: { include: { Item: { select: linkProperties }}}}},
      itemStats: true,
      _count: {
        select: { ingredient: true, suffixIn: true, contains: true, containedIn: true, mysticForgeIngredient: true }
      }
    }
  });
}, ['item'], { revalidate: 60 });

export const getRevision = cache(async (id: number, language: Language, revisionId?: string) => {
  const db = await database();
  const revision = revisionId
    ? await db.revision.findUnique({ where: { id: revisionId }})
    : await db.revision.findFirst({ where: { [`currentItem_${language}`]: { id }}});

  return {
    revision,
    data: revision ? JSON.parse(revision.data) as Item : undefined,
  };
}, ['revision-item'], { revalidate: 60 });
