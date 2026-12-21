import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { AchievementRewardType } from '@gw2treasures/database';
import { AchievementRewardItems, AchievementRewardTitles } from './AchievementRewards';
import { uniqueAchievements, type AchievementTableReward } from './AchievementTable.data';
import { BaseUrlProvider } from '../BaseUrl/BaseUrlContext';

vi.mock('../Item/ItemLinkTooltip', () => ({ ItemLinkTooltip: () => null }));
vi.mock('../Format/FormatNumber', () => ({ FormatNumber: ({ value }: { value: number }) => value }));

const item = {
  id: 123,
  name_de: 'Gegenstand',
  name_en: 'Item',
  name_es: 'Objeto',
  name_fr: 'Objet',
  icon: null,
  rarity: 'Rare',
} as const;

const title = { id: 456, name_de: 'Titel', name_en: 'Title', name_es: 'Título', name_fr: 'Titre' };

describe('achievement rewards', () => {
  it('renders rewards in order, preserving repeated items and counts and showing unknown items', () => {
    const rewards: AchievementTableReward[] = [
      { index: 0, type: AchievementRewardType.Item, rawId: 123, item, title: null, count: 1 },
      { index: 1, type: AchievementRewardType.Item, rawId: 789, item: null, title: null, count: 5 },
      { index: 2, type: AchievementRewardType.Item, rawId: 123, item, title: null, count: 3 },
      { index: 3, type: AchievementRewardType.Title, rawId: 456, item: null, title, count: null },
    ];
    const markup = renderToStaticMarkup(<BaseUrlProvider baseUrl="https://gw2treasures.com/"><AchievementRewardItems rewards={rewards}/></BaseUrlProvider>);
    const rows = [...markup.matchAll(/<li>(.*?)<\/li>/g)].map(([, row]) => row);

    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain('href="/item/123"');
    expect(rows[0]).not.toContain('×\u202F1');
    expect(rows[1]).toContain('Unknown item');
    expect(rows[1]).toContain('×\u202F5');
    expect(rows[2]).toContain('href="/item/123"');
    expect(rows[2]).toContain('×\u202F3');

    expect(renderToStaticMarkup(<AchievementRewardTitles rewards={rewards} language="en"/>)).toBe('Title');
  });

  it('deduplicates achievements reached through multiple relation rows', () => {
    const first = { id: 1, name: 'First' };
    const second = { id: 2, name: 'Second' };

    expect(uniqueAchievements([{ achievement: first }, { achievement: second }, { achievement: first }])).toEqual([first, second]);
  });
});
