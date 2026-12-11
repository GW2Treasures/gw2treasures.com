import type { Achievement, Language } from '@gw2treasures/database';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import type { FC, ReactNode } from 'react';
import { ColumnSelect } from '../Table/ColumnSelect';
import { AchievementLink } from './AchievementLink';
import { AccountAchievementProgressHeader, AccountAchievementProgressRow } from './AccountAchievementProgress';
import type { With, WithIcon } from '@/lib/with';
import { compareLocalizedName } from '@/lib/localizedName';
import { Icon } from '@gw2treasures/ui';
import { FormatNumber } from '../Format/FormatNumber';
import { Tip } from '@gw2treasures/ui/components/Tip/Tip';
import { AchievementFlags, displayedFlags } from './AchievementFlags';
import { DropDown } from '@gw2treasures/ui/components/DropDown/DropDown';
import { Button, LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { MenuList } from '@gw2treasures/ui/components/Layout/MenuList';
import { Mastery } from './Mastery';
import { AchievementProgressToggle } from './AchievementProgressTypeContext';
import { AchievementPoints } from './AchievementPoints';
import { UserGate } from '../User/gate';
import type { AchievementTableReward } from './AchievementTable.data';
import { AchievementRewardItems, AchievementRewardTitles } from './AchievementRewards';
import { getTranslate } from '@/lib/translate';

export interface AchievementTableProps {
  language: Language,
  achievements: With<WithIcon<Achievement>, {
    rewards: AchievementTableReward[],
  }>[],
  headline?: ReactNode,
  headlineId?: string,
  sort?: boolean,

  showMastery?: boolean,
  showRewardsTitle?: boolean,

  collapsed?: boolean | 'historic',
  children?: (table: ReactNode, columnSelect: ReactNode) => ReactNode,
}

function compare(language: Language, a: AchievementTableProps['achievements'][number], b: AchievementTableProps['achievements'][number]) {
  if(a.historic !== b.historic) {
    return a.historic ? 1 : -1;
  }

  const aHasMoveToTop = a.flags.includes('MoveToTop');
  if(aHasMoveToTop !== b.flags.includes('MoveToTop')) {
    return aHasMoveToTop ? -1 : 1;
  }

  return compareLocalizedName(language)(a, b);
}

export const AchievementTable: FC<AchievementTableProps> = ({ language, achievements, headline, headlineId, sort = true, showMastery, showRewardsTitle, collapsed, children }) => {
  // sort achievements first by "moveToTop", then alphabetically
  const sortedAchievements = sort
    ? achievements.toSorted((a, b) => compare(language, a, b))
    : collapsed === 'historic'
      ? achievements.toSorted((a, b) => a.historic !== b.historic ? (a.historic ? 1 : -1) : 0)
      : achievements;

  const anyHasFlags = sortedAchievements.some(({ flags }) => flags.some((flag) => displayedFlags.includes(flag)));
  const anyHasMastery = sortedAchievements.some(({ mastery }) => mastery);
  const anyHasTitle = sortedAchievements.some(({ rewards }) => rewards.some(({ title }) => title !== null));
  const anyHasItem = sortedAchievements.some(({ rewards }) => rewards.some(({ item }) => item !== null));

  const t = getTranslate(language);

  const Achievements = createDataTable(sortedAchievements, ({ id }) => id);

  const historicCount = sortedAchievements.filter(({ historic }) => !historic).length;

  const table = (
    <Achievements.Table collapsed={collapsed === 'historic' ? historicCount : collapsed}>
      <Achievements.Column id="id" title={t('itemTable.column.id')} sortBy="id" hidden small align="right">
        {({ id }) => id}
      </Achievements.Column>
      <Achievements.Column id="achievement" title={t('achievementTable.column.achievement')} sortBy={`name_${language}`}>
        {(achievement) => <AchievementLink achievement={achievement}/>}
      </Achievements.Column>
      <Achievements.Column id="flags" align="right" title={t('achievementTable.column.flags')} small sortBy={({ flags }) => flags.filter((flag) => displayedFlags.includes(flag)).length} hidden={!anyHasFlags}>
        {({ flags }) => <AchievementFlags flags={flags}/>}
      </Achievements.Column>
      <Achievements.Column id="mastery" title={<MasteryColumnHeader>{t('achievementTable.column.mastery')}</MasteryColumnHeader>} sortBy="mastery" hidden={showMastery === undefined ? !anyHasMastery : !showMastery}>
        {({ mastery }) => mastery && <Mastery mastery={mastery}/>}
      </Achievements.Column>
      <Achievements.Column id="title" title={<TitleColumnHeader>{t('achievementTable.column.title')}</TitleColumnHeader>} sortBy={({ rewards }) => rewards.filter(({ title }) => title !== null).length} hidden={showRewardsTitle === undefined ? !anyHasTitle : !showRewardsTitle}>
        {({ rewards }) => <AchievementRewardTitles rewards={rewards} language={language}/>}
      </Achievements.Column>
      <Achievements.Column id="items" title={t('achievementTable.column.items')} sortBy={({ rewards }) => rewards.filter(({ item }) => item !== null).length} hidden={!anyHasItem}>
        {({ rewards }) => <AchievementRewardItems rewards={rewards}/>}
      </Achievements.Column>
      <Achievements.Column id="unlocks" title={t('achievementTable.column.unlocks')} align="right" small hidden sortBy="unlocks">
        {({ unlocks }) => unlocks && <Tip tip={t('achievementTable.unlocks.source')}><FormatNumber value={Math.round(unlocks * 1000) / 10} unit="%"/></Tip>}
      </Achievements.Column>
      <Achievements.Column id="points" align="right" title={t('achievementTable.column.points')} small sortBy="points">
        {({ points }) => <AchievementPoints points={points}/>}
      </Achievements.Column>
      <Achievements.DynamicColumns id="account-progress" title={t('achievementTable.column.accountProgress')} headers={<AccountAchievementProgressHeader/>}>
        {(achievement) => <AccountAchievementProgressRow achievement={achievement}/>}
      </Achievements.DynamicColumns>
      <Achievements.Column id="actions" title="" small fixed>
        {({ id }) => (
          <DropDown button={<Button iconOnly appearance="menu"><Icon icon="more"/></Button>} preferredPlacement="right-start">
            <MenuList>
              <LinkButton appearance="menu" icon="eye" href={`/achievement/${id}`}>{t('achievementTable.viewAchievement')}</LinkButton>
            </MenuList>
          </DropDown>
        )}
      </Achievements.Column>
    </Achievements.Table>
  );

  const settings = (
    <UserGate key="settings">
      <DropDown button={<Button icon="settings">{t('settings')}</Button>}>
        <MenuList>
          <AchievementProgressToggle key="progressType" objectives={t('achievementTable.progress.objectives')} points={t('achievementTable.progress.points')}/>
        </MenuList>
      </DropDown>
    </UserGate>
  );

  const actions = [
    settings,
    <ColumnSelect key="columns" table={Achievements}/>,
  ];

  if(children) {
    return children(table, actions);
  }

  return (
    <>
      {headline && headlineId && (<Headline id={headlineId} actions={actions}>{headline}</Headline>)}
      {table}
    </>
  );
};

const MasteryColumnHeader: FC<{ children: ReactNode }> = ({ children }) => (<><Icon icon="mastery"/> {children}</>);
const TitleColumnHeader: FC<{ children: ReactNode }> = ({ children }) => (<><Icon icon="title"/> {children}</>);
