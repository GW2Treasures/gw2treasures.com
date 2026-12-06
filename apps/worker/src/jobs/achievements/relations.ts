import type { Achievement } from '@gw2api/types/data/achievement';
import type { Prisma } from '@gw2treasures/database';
import type { LocalizedObject } from '../helper/types';

type KnownIds = {
  items: Set<number>,
  skins: Set<number>,
  minis: Set<number>,
  titles: Set<number>,
};

/** Check whether an API value is a non-array object. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Check whether an API ID is positive and fits a database Int column. */
function isApiId(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 && value <= 2147483647;
}

/** Return an optional API array, rejecting malformed values. */
function entries(value: unknown, achievementId: number, field: string): unknown[] {
  if(value === undefined) {
    return [];
  }
  if(!Array.isArray(value)) {
    throw new Error(`Achievement ${achievementId} has invalid ${field}`);
  }
  return value;
}

/** Retrieve a bit's localized text after checking its identity. */
function localizedText(achievement: Achievement, index: number, type: string, id: number, language: string) {
  const bit = entries(achievement.bits, achievement.id, `${language} bits`)[index];
  // Do not attach a hint to the wrong target if the localized arrays differ.
  if(!isRecord(bit) || bit.type !== type || bit.id !== id || (bit.text !== undefined && typeof bit.text !== 'string')) {
    throw new Error(`Achievement ${achievement.id} bit ${index} has invalid or mismatched ${language} data`);
  }
  return bit.text ?? null;
}

/** Build current bit and reward relation rows from localized achievement data. */
export function achievementRelations(achievements: LocalizedObject<Achievement>, known: KnownIds) {
  const bits: Prisma.AchievementBitCreateManyAchievementInput[] = [];
  const rewards: Prisma.AchievementRewardCreateManyAchievementInput[] = [];

  // Keep the original API indices, including gaps for text-only and empty bits.
  for(const [index, bit] of entries(achievements.en.bits, achievements.en.id, 'bits').entries()) {
    if(!isRecord(bit)) {
      throw new Error(`Achievement ${achievements.en.id} bit ${index} is not an object`);
    }
    if(Object.keys(bit).length === 0 || bit.type === 'Text') {
      continue;
    }
    if((bit.type !== 'Item' && bit.type !== 'Skin' && bit.type !== 'Minipet') || !isApiId(bit.id)) {
      throw new Error(`Achievement ${achievements.en.id} bit ${index} has an invalid type or target`);
    }

    // Keep raw IDs when targets are missing so the relations can be linked later.
    bits.push({
      index,
      type: bit.type,
      rawId: bit.id,
      itemId: bit.type === 'Item' && known.items.has(bit.id) ? bit.id : null,
      skinId: bit.type === 'Skin' && known.skins.has(bit.id) ? bit.id : null,
      miniId: bit.type === 'Minipet' && known.minis.has(bit.id) ? bit.id : null,
      text_de: localizedText(achievements.de, index, bit.type, bit.id, 'de'),
      text_en: localizedText(achievements.en, index, bit.type, bit.id, 'en'),
      text_es: localizedText(achievements.es, index, bit.type, bit.id, 'es'),
      text_fr: localizedText(achievements.fr, index, bit.type, bit.id, 'fr'),
    });
  }

  for(const [index, reward] of entries(achievements.en.rewards, achievements.en.id, 'rewards').entries()) {
    if(!isRecord(reward)) {
      throw new Error(`Achievement ${achievements.en.id} reward ${index} is not an object`);
    }
    // Coins and mastery rewards have no target relation and remain in revision data.
    if(reward.type === 'Coins' || reward.type === 'Mastery') {
      continue;
    }
    if((reward.type !== 'Item' && reward.type !== 'Title') || !isApiId(reward.id)) {
      throw new Error(`Achievement ${achievements.en.id} reward ${index} has an invalid type or target`);
    }
    if(reward.type === 'Item' && (typeof reward.count !== 'number' || !Number.isInteger(reward.count) || reward.count < -2147483648 || reward.count > 2147483647)) {
      throw new Error(`Achievement ${achievements.en.id} reward ${index} has an invalid count`);
    }

    rewards.push({
      index,
      type: reward.type,
      rawId: reward.id,
      itemId: reward.type === 'Item' && known.items.has(reward.id) ? reward.id : null,
      titleId: reward.type === 'Title' && known.titles.has(reward.id) ? reward.id : null,
      count: reward.type === 'Item' && typeof reward.count === 'number' ? reward.count : null,
    });
  }

  return { bits, rewards };
}
