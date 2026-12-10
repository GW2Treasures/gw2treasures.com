import type { Achievement } from '@gw2api/types/data/achievement';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { AchievementsJob } from './achievements';
import { achievementRelations } from './relations';
import type { LocalizedObject } from '../helper/types';

const mocks = vi.hoisted(() => {
  const db = {
    item: { findMany: vi.fn() },
    skin: { findMany: vi.fn() },
    mini: { findMany: vi.fn() },
    title: { findMany: vi.fn() },
    achievement: { findMany: vi.fn(), create: vi.fn(), update: vi.fn(), updateMany: vi.fn() },
    achievementCategory: { findMany: vi.fn() },
    achievementBit: { deleteMany: vi.fn(), createMany: vi.fn() },
    achievementReward: { deleteMany: vi.fn(), createMany: vi.fn() },
    job: { count: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
    $executeRaw: vi.fn(),
  };
  return {
    db,
    load: vi.fn(),
    fetch: vi.fn(),
    createRevision: vi.fn(),
  };
});

vi.mock('../../db', () => ({ db: mocks.db }));
vi.mock('../helper/load-entities', () => ({ loadLocalizedEntities: mocks.load }));
vi.mock('../helper/fetchApi', () => ({ fetchApi: mocks.fetch }));
vi.mock('../helper/createIcon', () => ({ createIcon: vi.fn().mockResolvedValue(undefined) }));
vi.mock('../helper/getCurrentBuild', () => ({ getCurrentBuild: () => Promise.resolve({ id: 1, createdAt: new Date() }) }));
vi.mock('../helper/revision-create', () => ({ createRevision: mocks.createRevision }));

const emptyBit = JSON.parse('{}');
const base: Achievement = {
  id: 1,
  name: 'Achievement',
  description: '',
  type: 'ItemSet',
  flags: [],
  locked_text: '',
  requirement: '',
  tiers: [{ count: 1, points: 2 }],
  bits: [
    { type: 'Text', text: 'Objective' },
    emptyBit,
    { type: 'Item', id: 10, text: 'Hint' },
    { type: 'Skin', id: 20 },
    { type: 'Minipet', id: 30, text: '' },
    { type: 'Item', id: 10 },
  ],
  rewards: [
    { type: 'Coins', count: 100 },
    { type: 'Item', id: 10, count: 3 },
    { type: 'Title', id: 40 },
    { type: 'Item', id: 11, count: 1 },
  ],
};

function localized(achievement: Achievement): LocalizedObject<Achievement> {
  return { de: achievement, en: achievement, es: achievement, fr: achievement };
}

function dbAchievement(achievement: LocalizedObject<Achievement>, removedFromApi = false) {
  const revision = (data: Achievement, language: string) => ({ id: language, data: JSON.stringify(data) });
  return {
    id: achievement.en.id,
    version: 9,
    removedFromApi,
    current_de: revision(achievement.de, 'de'),
    current_en: revision(achievement.en, 'en'),
    current_es: revision(achievement.es, 'es'),
    current_fr: revision(achievement.fr, 'fr'),
  };
}

const known = {
  items: new Set([10]),
  skins: new Set([20]),
  minis: new Set<number>(),
  titles: new Set([40]),
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.db.$transaction.mockImplementation((fn) => fn(mocks.db));
  mocks.db.item.findMany.mockResolvedValue([{ id: 10 }]);
  mocks.db.skin.findMany.mockResolvedValue([{ id: 20 }]);
  mocks.db.mini.findMany.mockResolvedValue([]);
  mocks.db.title.findMany.mockResolvedValue([{ id: 40 }]);
  mocks.db.achievement.findMany.mockResolvedValue([]);
  mocks.db.achievementCategory.findMany.mockResolvedValue([]);
  mocks.createRevision.mockResolvedValue({ id: 'new-revision' });
});

describe('achievement relations', () => {
  test('preserves array indices, localized text, counts and unresolved targets', () => {
    const data = localized(base);
    data.de = { ...base, bits: base.bits?.map((bit, index) => index === 2 ? { type: 'Item', id: 10, text: 'Hinweis' } : bit) };
    const { bits, rewards } = achievementRelations(data, known);

    expect(bits).toEqual([
      { index: 2, type: 'Item', rawId: 10, itemId: 10, skinId: null, miniId: null, text_de: 'Hinweis', text_en: 'Hint', text_es: 'Hint', text_fr: 'Hint' },
      { index: 3, type: 'Skin', rawId: 20, itemId: null, skinId: 20, miniId: null, text_de: null, text_en: null, text_es: null, text_fr: null },
      { index: 4, type: 'Minipet', rawId: 30, itemId: null, skinId: null, miniId: null, text_de: '', text_en: '', text_es: '', text_fr: '' },
      { index: 5, type: 'Item', rawId: 10, itemId: 10, skinId: null, miniId: null, text_de: null, text_en: null, text_es: null, text_fr: null },
    ]);
    expect(rewards).toEqual([
      { index: 1, type: 'Item', rawId: 10, itemId: 10, titleId: null, count: 3 },
      { index: 2, type: 'Title', rawId: 40, itemId: null, titleId: 40, count: null },
      { index: 3, type: 'Item', rawId: 11, itemId: null, titleId: null, count: 1 },
    ]);
  });

  test('rejects mismatched localized bits and malformed rewards', () => {
    const data = localized(base);
    data.fr = { ...base, bits: base.bits?.map((bit, index) => index === 2 ? { type: 'Item', id: 99 } : bit) };
    expect(() => achievementRelations(data, known)).toThrow('Achievement 1 bit 2');

    const invalid: Achievement = { ...base, rewards: JSON.parse('[{"type":"Item","id":10}]') };
    expect(() => achievementRelations(localized(invalid), known)).toThrow('Achievement 1 reward 0 has an invalid count');

    const invalidBits: Achievement = { ...base, bits: JSON.parse('null') };
    expect(() => achievementRelations(localized(invalidBits), known)).toThrow('Achievement 1 has invalid bits');
  });
});

describe('achievement job', () => {
  test('creates new achievements with their relation rows', async () => {
    const data = localized(base);
    mocks.load.mockResolvedValue(new Map([[1, data]]));
    await AchievementsJob.run({ ids: [1] });

    expect(mocks.db.achievement.create).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({
        version: 10,
        bits: { createMany: { data: achievementRelations(data, known).bits }},
        rewards: { createMany: { data: achievementRelations(data, known).rewards }},
      }),
    }));
  });

  test('migrates a removed achievement from stored revisions and replaces rows', async () => {
    const data = localized(base);
    mocks.db.achievement.findMany.mockResolvedValue([dbAchievement(data, true)]);
    await AchievementsJob.run({ ids: [1], removed: true });

    expect(mocks.load).not.toHaveBeenCalled();
    expect(mocks.db.achievementBit.deleteMany).toHaveBeenCalledWith({ where: { achievementId: 1 }});
    expect(mocks.db.achievementReward.deleteMany).toHaveBeenCalledWith({ where: { achievementId: 1 }});
    expect(mocks.db.achievementBit.createMany).toHaveBeenCalledWith({
      data: achievementRelations(data, known).bits.map((bit) => ({ ...bit, achievementId: 1 })),
    });
    expect(mocks.db.achievement.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ version: 10, removedFromApi: true }),
    }));
  });

  test('migrates an unchanged active achievement and skips relation writes on retry', async () => {
    const data = localized(base);
    const existing = dbAchievement(data);
    mocks.db.achievement.findMany.mockResolvedValue([existing]);
    mocks.load.mockResolvedValue(new Map([[1, data]]));

    await AchievementsJob.run({ ids: [1] });

    expect(mocks.db.achievementReward.createMany).toHaveBeenCalledWith({
      data: achievementRelations(data, known).rewards.map((reward) => ({ ...reward, achievementId: 1 })),
    });
    expect(mocks.db.achievement.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ version: 10, removedFromApi: false }),
    }));

    vi.clearAllMocks();
    mocks.db.achievement.findMany.mockResolvedValue([{ ...existing, version: 10 }]);
    await AchievementsJob.run({ ids: [1] });

    expect(mocks.db.achievementBit.deleteMany).not.toHaveBeenCalled();
    expect(mocks.db.achievementReward.createMany).not.toHaveBeenCalled();
    expect(mocks.db.achievement.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: { lastCheckedAt: expect.any(Date) },
    });
  });

  test('replaces stale rows when a revision removes all related bits and rewards', async () => {
    const previous = localized(base);
    const updated = localized({ ...base, bits: [{ type: 'Text', text: 'New objective' }], rewards: [] });
    mocks.db.achievement.findMany.mockResolvedValue([dbAchievement(previous)]);
    mocks.load.mockResolvedValue(new Map([[1, updated]]));

    await AchievementsJob.run({ ids: [1] });

    expect(mocks.db.achievementBit.deleteMany).toHaveBeenCalledWith({ where: { achievementId: 1 }});
    expect(mocks.db.achievementReward.deleteMany).toHaveBeenCalledWith({ where: { achievementId: 1 }});
    expect(mocks.db.achievementBit.createMany).not.toHaveBeenCalled();
    expect(mocks.db.achievementReward.createMany).not.toHaveBeenCalled();
    expect(mocks.db.achievement.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ version: 10, removedFromApi: false }),
    }));
  });

  test('does not advance the version if relation writes fail', async () => {
    const data = localized(base);
    mocks.db.achievement.findMany.mockResolvedValue([dbAchievement(data)]);
    mocks.load.mockResolvedValue(new Map([[1, data]]));
    mocks.db.achievementBit.createMany.mockRejectedValueOnce(new Error('write failed'));

    await expect(AchievementsJob.run({ ids: [1] })).rejects.toThrow('write failed');
    expect(mocks.db.achievement.update).not.toHaveBeenCalled();
  });

  test('does not advance the version if localized bits do not match', async () => {
    const data = localized(base);
    data.fr = { ...base, bits: base.bits?.map((bit, index) => index === 2 ? { type: 'Item', id: 99 } : bit) };
    mocks.db.achievement.findMany.mockResolvedValue([dbAchievement(localized(base))]);
    mocks.load.mockResolvedValue(new Map([[1, data]]));

    await expect(AchievementsJob.run({ ids: [1] })).rejects.toThrow('Achievement 1 bit 2');
    expect(mocks.db.achievementBit.deleteMany).not.toHaveBeenCalled();
    expect(mocks.db.achievement.update).not.toHaveBeenCalled();
  });

  test('queues removed version migrations separately from API fetches', async () => {
    mocks.db.job.count.mockResolvedValue(0);
    mocks.fetch.mockResolvedValue([1, 4]);
    mocks.db.achievement.findMany
      // Hall of Monuments achievements
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([{ id: 1 }, { id: 2 }, { id: 3 }])
      .mockResolvedValueOnce([{ id: 1 }, { id: 2 }, { id: 5 }]);

    await AchievementsJob.run({});

    expect(mocks.db.$executeRaw).toHaveBeenCalledTimes(5);
    expect(mocks.db.job.create).toHaveBeenCalledTimes(2);
    expect(mocks.db.job.create).toHaveBeenCalledWith({ data: { type: 'achievements', data: { ids: [4, 1] }}});
    expect(mocks.db.job.create).toHaveBeenCalledWith({ data: { type: 'achievements', data: { ids: [2, 3, 5], removed: true }}});
  });
});
