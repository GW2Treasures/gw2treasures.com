import { linkProperties } from '@/lib/linkProperties';
import type { Prisma } from '@gw2treasures/database';

export const achievementTableInclude = {
  icon: true,
  rewards: {
    orderBy: { index: 'asc' },
    select: {
      index: true,
      type: true,
      rawId: true,
      count: true,
      item: { select: linkProperties },
      title: { select: { id: true, name_de: true, name_en: true, name_es: true, name_fr: true }},
    },
  },
} as const satisfies Prisma.AchievementInclude;

export const achievementTableRelation = {
  select: { achievement: { include: achievementTableInclude }},
} as const;

export type AchievementTableReward = Prisma.AchievementGetPayload<{ include: typeof achievementTableInclude }>['rewards'][number];

export function uniqueAchievements<T extends { id: number }>(rows: { achievement: T }[]): T[] {
  return [...new Map(rows.map(({ achievement }) => [achievement.id, achievement])).values()];
}
