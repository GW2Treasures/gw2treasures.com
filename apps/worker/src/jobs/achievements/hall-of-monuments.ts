import { Achievement } from '@gw2api/types/data/achievement';
import type { PrismaTransaction } from '../../db';

const HALL_OF_MONUMENTS_GROUP_ID = 'A36040F2-3C38-4378-A065-E7D3C96D5194';
const HALL_OF_MONUMENTS_REQUIREMENT = 'Complete the respective achievement(s) and claim the reward.';

/** Manual matches for Hall of Monuments achievements whose name is ambiguous. (HoM achievement id -> target achievement id) */
const OVERRIDES: Record<number, number> = {
  // "Fractal Master" (fractal scale 76-100), the other "Fractal Master" is a skin collection
  10045: 2415,
};

interface MatchAchievement {
  id: number,
  name_en: string,
  achievementCategoryId: number | null,
}

/** Check whether the (english) achievement revision data has the requirement text used by all Hall of Monuments achievements. */
export function hasHallOfMonumentsRequirement(revisionData: string) {
  return (JSON.parse(revisionData) as Achievement).requirement === HALL_OF_MONUMENTS_REQUIREMENT;
}

/**
 * Match Hall of Monuments achievements to the achievement they track by name.
 *
 * Returns a map from HoM achievement id to the target id (or `null` if there is no unambiguous target).
 */
export function matchHallOfMonuments(sources: MatchAchievement[], candidates: MatchAchievement[]) {
  const sourceIds = new Set(sources.map(({ id }) => id));
  const targetsByName = Map.groupBy(
    candidates.filter(({ id }) => !sourceIds.has(id)),
    ({ name_en }) => name_en
  );

  return new Map(sources.map((source): [number, number | null] => {
    const override = OVERRIDES[source.id];
    if(override !== undefined) {
      // the override target might not have been imported yet, linking it would violate the foreign key
      const target = candidates.find(({ id }) => id === override && !sourceIds.has(id));
      return [source.id, target?.id ?? null];
    }

    const targets = (targetsByName.get(source.name_en) ?? [])
      // new achievements get their category assigned by a separate job, ignore them until the category is known
      .filter(({ achievementCategoryId }) => achievementCategoryId !== null && achievementCategoryId !== source.achievementCategoryId);

    if(targets.length > 1) {
      console.warn(`[achievements] Hall of Monuments achievement ${source.id} (${source.name_en}) is ambiguous: ${targets.map(({ id }) => id).join(', ')}`);
    }

    return [source.id, targets.length === 1 ? targets[0].id : null];
  }));
}

/** Link Hall of Monuments achievements to the achievements they track. */
export async function reconcileHallOfMonuments(db: PrismaTransaction) {
  const groupAchievements = await db.achievement.findMany({
    where: { achievementCategory: { achievementGroupId: HALL_OF_MONUMENTS_GROUP_ID }},
    select: { id: true, name_en: true, achievementCategoryId: true, hallOfMonumentsTargetId: true, current_en: { select: { data: true }}},
  });

  const sources = groupAchievements.filter(({ current_en }) => hasHallOfMonumentsRequirement(current_en.data));

  // clear links of achievements that are no longer Hall of Monuments achievements
  await db.achievement.updateMany({
    where: { hallOfMonumentsTargetId: { not: null }, id: { notIn: sources.map(({ id }) => id) }},
    data: { hallOfMonumentsTargetId: null },
  });

  if(sources.length === 0) {
    return;
  }

  const candidates = await db.achievement.findMany({
    where: {
      OR: [
        { name_en: { in: [...new Set(sources.map(({ name_en }) => name_en))] }},
        { id: { in: Object.values(OVERRIDES) }},
      ]
    },
    select: { id: true, name_en: true, achievementCategoryId: true },
  });

  const matches = matchHallOfMonuments(sources, candidates);

  for(const source of sources) {
    const targetId = matches.get(source.id) ?? null;

    if(targetId !== source.hallOfMonumentsTargetId) {
      await db.achievement.update({ where: { id: source.id }, data: { hallOfMonumentsTargetId: targetId }});
    }
  }
}
