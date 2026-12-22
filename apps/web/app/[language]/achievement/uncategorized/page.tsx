import { database } from '@/lib/database';
import { AchievementLink } from '@/components/Achievement/AchievementLink';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { AchievementPoints } from '@/components/Achievement/AchievementPoints';
import { Icon } from '@gw2treasures/ui';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { AccountAchievementProgressHeader, AccountAchievementProgressRow } from '@/components/Achievement/AccountAchievementProgress';
import { PageLayout } from '@/components/Layout/PageLayout';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { cache } from '@/lib/cache';
import { createMetadata } from '@/lib/metadata';
import { getLanguage } from '@/lib/translate';
import { achievementTableInclude } from '@/components/Achievement/AchievementTable.data';
import { AchievementRewardItems, AchievementRewardTitles } from '@/components/Achievement/AchievementRewards';
import { PageView } from '@/components/PageView/PageView';

const getUncategorizedAchievements = cache(async () => {
  const db = await database();
  const achievements = await db.achievement.findMany({
    where: { achievementCategoryId: null },
    include: achievementTableInclude,
  });

  return { achievements };
}, ['uncategorized-achievements'], { revalidate: 60 });

async function AchievementUncategorizedPage() {
  const language = await getLanguage();
  const { achievements } = await getUncategorizedAchievements();

  const UncategorizedAchievements = createDataTable(achievements, ({ id }) => id);

  return (
    <PageLayout>
      <Headline id="achievements" actions={<ColumnSelect table={UncategorizedAchievements}/>}>Uncategorized Achievements</Headline>

      <p>Achievements that are currently not assigned to any category.</p>

      <UncategorizedAchievements.Table>
        <UncategorizedAchievements.Column id="id" title="ID" sortBy="id" hidden small align="right">
          {({ id }) => id}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.Column id="achievement" title="Achievement" sortBy={`name_${language}`}>
          {(achievement) => <AchievementLink achievement={achievement}/>}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.Column id="points" align="right" title="AP" sortBy="points">
          {({ points }) => <AchievementPoints points={points}/>}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.Column id="mastery" title={<MasteryColumnHeader/>} sortBy="mastery">
          {({ mastery }) => mastery}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.Column id="title" title={<TitleColumnHeader/>} sortBy={({ rewards }) => rewards.filter(({ title }) => title !== null).length}>
          {({ rewards }) => <AchievementRewardTitles rewards={rewards} language={language}/>}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.Column id="items" title="Items" sortBy={({ rewards }) => rewards.filter(({ item }) => item !== null).length}>
          {({ rewards }) => <AchievementRewardItems rewards={rewards}/>}
        </UncategorizedAchievements.Column>
        <UncategorizedAchievements.DynamicColumns id="account-progress" title="Account Progress" headers={<AccountAchievementProgressHeader/>}>
          {(achievement) => <AccountAchievementProgressRow achievement={achievement}/>}
        </UncategorizedAchievements.DynamicColumns>
      </UncategorizedAchievements.Table>
      <PageView page="achievement/uncategorized"/>
    </PageLayout>
  );
}

export default AchievementUncategorizedPage;

export const generateMetadata = createMetadata({
  title: 'Uncategorized Achievements'
});

const MasteryColumnHeader = () => (<><Icon icon="mastery"/> Mastery</>);
const TitleColumnHeader = () => (<><Icon icon="title"/> Title</>);
