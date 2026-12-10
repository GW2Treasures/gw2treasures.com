import { describe, expect, test, vi } from 'vitest';
import type { PrismaTransaction } from '../../db';
import { hasHallOfMonumentsRequirement, matchHallOfMonuments, reconcileHallOfMonuments } from './hall-of-monuments';

const achievement = (id: number, name_en: string, achievementCategoryId: number | null) => ({ id, name_en, achievementCategoryId });

describe('matchHallOfMonuments', () => {
  test('matches by exact name in a different category', () => {
    const sources = [achievement(1, 'Gladiator: Tier 5', 497), achievement(2, 'Fashion Forward', 499)];
    const candidates = [
      ...sources,
      achievement(10, 'Gladiator: Tier 5', 3),
      // the multi-tier base achievement must not match
      achievement(11, 'Gladiator', 3),
      achievement(12, 'Fashion Forward', 6),
    ];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[1, 10], [2, 12]]));
  });

  test('matches achievements in other categories of the same group', () => {
    const sources = [achievement(1, 'Closer to the Stars', 499)];
    const candidates = [...sources, achievement(2, 'Closer to the Stars', 11)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[1, 2]]));
  });

  test('does not match itself, the same category or other Hall of Monuments achievements', () => {
    const sources = [achievement(1, 'Same', 499), achievement(2, 'Same', 497), achievement(3, 'Same Category', 499)];
    const candidates = [...sources, achievement(4, 'Same Category', 499)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[1, null], [2, null], [3, null]]));
  });

  test('ignores uncategorized achievements', () => {
    const sources = [achievement(1, 'Uncategorized', 499)];
    const candidates = [...sources, achievement(2, 'Uncategorized', null), achievement(3, 'Uncategorized', 5)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[1, 3]]));
  });

  test('skips ambiguous names', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const sources = [achievement(1, 'Ambiguous', 499)];
    const candidates = [...sources, achievement(2, 'Ambiguous', 5), achievement(3, 'Ambiguous', 6)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[1, null]]));
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  test('uses overrides for ambiguous names', () => {
    const sources = [achievement(10045, 'Fractal Master', 499)];
    const candidates = [...sources, achievement(1712, 'Fractal Master', 75), achievement(2415, 'Fractal Master', 30)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[10045, 2415]]));
  });

  test('does not link an override target that does not exist (yet)', () => {
    const sources = [achievement(10045, 'Fractal Master', 499)];
    const candidates = [...sources, achievement(1712, 'Fractal Master', 75)];

    expect(matchHallOfMonuments(sources, candidates)).toEqual(new Map([[10045, null]]));
  });
});

describe('hasHallOfMonumentsRequirement', () => {
  test('checks the requirement text', () => {
    const data = (requirement: string) => JSON.stringify({ id: 1, name: 'Test', requirement });

    expect(hasHallOfMonumentsRequirement(data('Complete the respective achievement(s) and claim the reward.'))).toBe(true);
    expect(hasHallOfMonumentsRequirement(data('Complete each fractal scale from 76 to 100.'))).toBe(false);
    expect(hasHallOfMonumentsRequirement('{"id":1}')).toBe(false);
  });
});

describe('reconcileHallOfMonuments', () => {
  const requirement = 'Complete the respective achievement(s) and claim the reward.';
  const source = (id: number, name_en: string, hallOfMonumentsTargetId: number | null, req = requirement) => ({
    ...achievement(id, name_en, 499),
    hallOfMonumentsTargetId,
    current_en: { data: JSON.stringify({ id, requirement: req }) },
  });

  function createDb(groupAchievements: ReturnType<typeof source>[], candidates: ReturnType<typeof achievement>[]) {
    const db = {
      achievement: {
        findMany: vi.fn().mockResolvedValueOnce(groupAchievements).mockResolvedValueOnce(candidates),
        update: vi.fn(),
        updateMany: vi.fn(),
      },
    };
    return { db, prisma: db as unknown as PrismaTransaction };
  }

  test('only updates changed links', async () => {
    const { db, prisma } = createDb(
      [source(1, 'Unchanged', 10), source(2, 'Changed', 20), source(3, 'Missing', 30)],
      [achievement(10, 'Unchanged', 5), achievement(21, 'Changed', 5)]
    );

    await reconcileHallOfMonuments(prisma);

    expect(db.achievement.update).toHaveBeenCalledTimes(2);
    expect(db.achievement.update).toHaveBeenCalledWith({ where: { id: 2 }, data: { hallOfMonumentsTargetId: 21 }});
    expect(db.achievement.update).toHaveBeenCalledWith({ where: { id: 3 }, data: { hallOfMonumentsTargetId: null }});
  });

  test('clears links of achievements that are no longer eligible', async () => {
    const { db, prisma } = createDb([source(1, 'Eligible', null), source(2, 'Changed requirement', 20, 'Something else')], [achievement(10, 'Eligible', 5)]);

    await reconcileHallOfMonuments(prisma);

    expect(db.achievement.updateMany).toHaveBeenCalledWith({
      where: { hallOfMonumentsTargetId: { not: null }, id: { notIn: [1] }},
      data: { hallOfMonumentsTargetId: null },
    });
  });

  test('clears all links if there are no Hall of Monuments achievements', async () => {
    const { db, prisma } = createDb([source(2, 'Changed requirement', 20, 'Something else')], []);

    await reconcileHallOfMonuments(prisma);

    expect(db.achievement.updateMany).toHaveBeenCalledWith({
      where: { hallOfMonumentsTargetId: { not: null }, id: { notIn: [] }},
      data: { hallOfMonumentsTargetId: null },
    });
    expect(db.achievement.findMany).toHaveBeenCalledOnce();
    expect(db.achievement.update).not.toHaveBeenCalled();
  });
});
