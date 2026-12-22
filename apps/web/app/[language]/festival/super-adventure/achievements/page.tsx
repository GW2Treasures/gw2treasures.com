import { AchievementTable } from '@/components/Achievement/AchievementTable';
import { Gw2Accounts } from '@/components/Gw2Api/Gw2Accounts';
import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { PageLayout } from '@/components/Layout/PageLayout';
import { cache } from '@/lib/cache';
import { achievementTableInclude } from '@/components/Achievement/AchievementTable.data';
import { database } from '@/lib/database';
import type { AchievementFlags } from '@gw2api/types/data/achievement';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { requiredScopes } from '../helper';
import { PageView } from '@/components/PageView/PageView';
import { getLanguage, getTranslate } from '@/lib/translate';
import { createMetadata } from '@/lib/metadata';

const achievementIds = [
  6031, // The Goldclaw Holiday Collection
  5005, // Festival Frequenter

  3393, // The Crimson Assassin
  5240, // The Glitched Adventure
  2867, // The Kaiser
  2880, // The King Toad
  2860, // The Storm Wizard
  2875, // The Super Adventure
];
const achievementCategoryIds = [
  162, // Daily Super Adventure Festival
  22, // Super Adventure Box: World 1
  45, // Super Adventure Box: World 2
  46, // Super Adventure Box: Tribulation Mode
  205, // Super Adventure Box: Nostalgia
  351, // Super Adventure Box: Quality Testing
];

const dailyFlags: AchievementFlags[] = ['Daily', 'Weekly', 'Monthly'];

const loadData = cache(async function loadData() {
  const db = await database();
  const [allAchievements] = await Promise.all([
    db.achievement.findMany({
      where: {
        OR: [
          { id: { in: achievementIds }},
          { achievementCategoryId: { in: achievementCategoryIds }}
        ]
      },
      include: achievementTableInclude,
    })
  ]);

  const groupedAchievements = allAchievements.reduce<{ achievements: typeof allAchievements, dailyAchievements: typeof allAchievements }>((grouped, achievement) => {
    const isDaily = dailyFlags.some((flag) => achievement.flags.includes(flag));
    grouped[isDaily ? 'dailyAchievements' : 'achievements'].push(achievement);
    return grouped;
  }, { achievements: [], dailyAchievements: [] });

  return { ...groupedAchievements };
}, ['super-adventure-box-achievements'], { revalidate: 60 * 60 });

export default async function SuperAdventureFestivalAchievementsPage() {
  const language = await getLanguage();
  const { achievements, dailyAchievements } = await loadData();

  return (
    <PageLayout>
      <Gw2Accounts requiredScopes={requiredScopes} loading={null} loginMessage={<Trans id="festival.achievements.login"/>} authorizationMessage={<Trans id="festival.achievements.authorize"/>}/>

      <AchievementTable achievements={achievements} language={language}>
        {(table, ColumnSelect) => (
          <>
            <Description actions={ColumnSelect}><Trans id="festival.super-adventure.achievements.description"/></Description>
            {table}
          </>
        )}
      </AchievementTable>

      <AchievementTable achievements={dailyAchievements} language={language} collapsed="historic" sort>
        {(table, columnSelect) => (
          <>
            <Headline actions={columnSelect} id="daily">Daily Achievements</Headline>
            {table}
          </>
        )}
      </AchievementTable>
      <PageView page="festival/super-adventure/achievements"/>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('navigation.achievements'),
    description: t('festival.super-adventure.achievements.description'),
  };
});

