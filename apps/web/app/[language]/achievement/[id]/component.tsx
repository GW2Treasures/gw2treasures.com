import type { Language } from '@gw2treasures/database';
import DetailLayout from '@/components/Layout/DetailLayout';
import { database } from '@/lib/database';
import { localizedName } from '@/lib/localizedName';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { Json } from '@/components/Format/Json';
import { Icon } from '@gw2treasures/ui';
import { notFound } from 'next/navigation';
import styles from './page.module.css';
import { Coins } from '@/components/Format/Coins';
import { ItemList } from '@/components/ItemList/ItemList';
import { linkProperties, linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import { ItemLink } from '@/components/Item/ItemLink';
import { SkinLink } from '@/components/Skin/SkinLink';
import { MiniLink } from '@/components/Mini/MiniLink';
import { AchievementLink } from '@/components/Achievement/AchievementLink';
import { AchievementInfobox } from '@/components/Achievement/AchievementInfobox';
import { RemovedFromApiNotice } from '@/components/Notice/RemovedFromApiNotice';
import { Breadcrumb, BreadcrumbItem } from '@/components/Breadcrumb/Breadcrumb';
import { AchievementCategoryLink } from '@/components/Achievement/AchievementCategoryLink';
import { AccountAchievementProgressHeader, AccountAchievementProgressRow, AccountAchievementProgressSnapshotRow } from '@/components/Achievement/AccountAchievementProgress';
import { TierTable } from './tier-table';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { PageView } from '@/components/PageView/PageView';
import { cache } from '@/lib/cache';
import { UnknownItem } from '@/components/Item/UnknownItem';
import { getTranslate, translateMany } from '@/lib/translate';
import type { AchievementFlags } from '@gw2api/types/data/achievement';
import { AchievementTable } from '@/components/Achievement/AchievementTable';
import { achievementTableInclude } from '@/components/Achievement/AchievementTable.data';
import type { ReactNode } from 'react';
import { Mastery, MasteryColors } from '@/components/Achievement/Mastery';
import Link from 'next/link';
import { loadRevision } from './data';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { AchievementProgressShareButton } from '@/components/Achievement/share/progress-button';
import type { AchievementProgressSnapshot } from '@/components/Achievement/share/types';
import { DataTableClientColumn } from '@gw2treasures/ui/components/Table/DataTable.client';
import { RevisionTable } from '@/components/Revision/table';
import { Trans } from '@/components/I18n/Trans';
import { IncursiveInvestigationBanner, incursiveInvestigationAchievementCategoryIds } from '@/app/[language]/incursive-investigation/Banner';
import { Gw2Markup } from '@/components/Format/Gw2Markup';


const notPartOfCategoryDisplayFlags: AchievementFlags[] = ['Repeatable', 'RequiresUnlock', 'Hidden', 'Daily', 'Weekly', 'IgnoreNearlyComplete'];

export interface AchievementPageComponentProps {
  language: Language,
  achievementId: number,
  revisionId?: string,
  snapshots?: AchievementProgressSnapshot[],
}

const getAchievement = cache(async (id: number, language: Language, revisionId?: string) => {
  const db = await database();
  const [achievement, revision] = await Promise.all([
    db.achievement.findUnique({
      where: { id },
      include: {
        icon: true,
        achievementCategory: {
          select: {
            ...linkPropertiesWithoutRarity,
            categoryDisplayId: true,
            achievementGroup: { select: { id: true, name_de: true, name_en: true, name_es: true, name_fr: true }},
            categoryDisplay: { select: linkPropertiesWithoutRarity }
          }
        },
        prerequisiteFor: { select: linkPropertiesWithoutRarity },
        prerequisites: { select: linkPropertiesWithoutRarity },
        hallOfMonumentsTarget: { include: achievementTableInclude },
        hallOfMonumentsFor: { include: achievementTableInclude },
        history: {
          include: { revision: { select: { id: true, buildId: true, hash: true, type: true, createdAt: true, description: true, language: true }}},
          where: { revision: { language }},
          orderBy: { revision: { createdAt: 'desc' }}
        },
      }
    }),
    loadRevision(id, language, revisionId)
  ]);

  if(!achievement || !revision.data) {
    notFound();
  }

  const bits = revision.data.bits ?? [];
  const rewards = revision.data.rewards ?? [];
  const itemIds = [
    ...bits.flatMap((bit) => bit.type === 'Item' ? [bit.id] : []),
    ...rewards.flatMap((reward) => reward.type === 'Item' ? [reward.id] : []),
  ];
  const skinIds = bits.flatMap((bit) => bit.type === 'Skin' ? [bit.id] : []);
  const miniIds = bits.flatMap((bit) => bit.type === 'Minipet' ? [bit.id] : []);
  const titleIds = rewards.flatMap((reward) => reward.type === 'Title' ? [reward.id] : []);

  const [categoryAchievements, items, skins, minis, titles] = await Promise.all([
    revision.data.flags.includes('CategoryDisplay')
      ? db.achievement.findMany({
          where: {
            achievementCategoryId: achievement.achievementCategoryId,
            id: { not: achievement.id },
            historic: false,
            NOT: { flags: { hasSome: notPartOfCategoryDisplayFlags }}
          },
          include: achievementTableInclude,
        })
      : Promise.resolve([]),
    db.item.findMany({ where: { id: { in: itemIds }}, select: linkProperties }),
    db.skin.findMany({ where: { id: { in: skinIds }}, select: linkProperties }),
    db.mini.findMany({ where: { id: { in: miniIds }}, select: linkPropertiesWithoutRarity }),
    db.title.findMany({ where: { id: { in: titleIds }}, select: { id: true, name_de: true, name_en: true, name_es: true, name_fr: true }}),
  ]);

  return { achievement, revision, categoryAchievements, items, skins, minis, titles };
}, ['achievement'], { revalidate: 60 });

export async function AchievementPageComponent({ language, achievementId, revisionId, snapshots }: AchievementPageComponentProps) {
  const { achievement, revision: { revision, data }, categoryAchievements, items, skins, minis, titles } = await getAchievement(achievementId, language, revisionId);

  // 404 if item doesn't exist
  if(!achievement || !revision || !data) {
    notFound();
  }

  const fixedRevision = revisionId !== undefined;

  const hasCategoryAchievements = data.flags.includes('CategoryDisplay') && data.type !== 'ItemSet' && categoryAchievements.length > 0;
  const Bits = data.bits && data.bits.length > 0 && !hasCategoryAchievements ? createDataTable(data.bits, (_, index) => index) : undefined;
  // the achievements shown as objectives are either the other achievements in the category (for category displays)
  // or the achievement a Hall of Monuments achievement tracks
  const objectiveAchievements = hasCategoryAchievements ? categoryAchievements : achievement.hallOfMonumentsTarget ? [achievement.hallOfMonumentsTarget] : [];
  const OptionalCategoryAchievementTable = objectiveAchievements.length > 0 ? AchievementTable : ({ children }: { children: (t: ReactNode, c: ReactNode) => ReactNode }) => children(null, null);
  // const CategoryAchievements = hasCategoryAchievements ? createDataTable(categoryAchievements, (achievement) => achievement.id) : undefined;

  const hasObjectives = !!(data.requirement || (data.bits && data.bits.length > 0) || categoryAchievements.length > 0 || objectiveAchievements.length > 0);
  const anyObjectiveHasHint = Bits !== undefined && data.bits?.some((bit) => bit.type !== 'Text' && bit.text);

  const t = getTranslate(language);
  const tierTableTranslations = translateMany(['achievement.objectives', 'achievement.tiers.total', 'achievement.tiers.points', 'achievement.tiers.missingPrerequisites', 'achievement.tiers.missingUnlock'], language);

  return (
    <DetailLayout
      color={achievement.icon?.color ?? undefined}
      title={data.name}
      icon={achievement.icon}
      breadcrumb={(
        <Breadcrumb>
          <BreadcrumbItem href="/achievement" name={t('navigation.achievements')}/>
          {achievement.achievementCategory?.achievementGroup ? <BreadcrumbItem href={`/achievement#${achievement.achievementCategory.achievementGroup.id}`} name={localizedName(achievement.achievementCategory.achievementGroup, language)}/> : <BreadcrumbItem name="Unknown Group"/>}
          {achievement.achievementCategory ? <BreadcrumbItem name={localizedName(achievement.achievementCategory, language)} href={`/achievement/category/${achievement.achievementCategoryId}`}><AchievementCategoryLink achievementCategory={achievement.achievementCategory} icon="none"/></BreadcrumbItem> : <BreadcrumbItem name="Unknown Category"/>}
        </Breadcrumb>
      )}
      infobox={<AchievementInfobox achievement={achievement} data={data} language={language}/>}
    >
      {achievement[`currentId_${language}`] !== revision.id && (
        <Notice icon="revision">You are viewing an old revision of this achievement{revision.buildId !== 0 && (<> (<Link href={`/build/${revision.buildId}`}>Build {revision.buildId}</Link>)</>)}. Some data is only available when viewing the latest version. <Link href={`/achievement/${achievement.id}`}>View latest</Link>.</Notice>
      )}
      {achievement[`currentId_${language}`] === revision.id && fixedRevision && (
        <Notice icon="revision">You are viewing this achievement at a fixed revision{revision.buildId !== 0 && (<> (<Link href={`/build/${revision.buildId}`}>Build {revision.buildId}</Link>)</>)}. Some data is only available when viewing the latest version. <Link href={`/achievement/${achievement.id}`}>View latest</Link>.</Notice>
      )}
      {!fixedRevision && achievement.removedFromApi && (
        <RemovedFromApiNotice type="achievement"/>
      )}

      {achievement.achievementCategoryId && incursiveInvestigationAchievementCategoryIds.includes(achievement.achievementCategoryId) && (
        <IncursiveInvestigationBanner/>
      )}

      {data.description && (
        <Gw2Markup markup={data.description} as="p"/>
      )}

      {data.flags.includes('RequiresUnlock') && (
        <>
          <Headline id="unlock">Unlock</Headline>
          <p>{data.locked_text || 'You have to unlock this achievement.'}</p>
        </>
      )}

      {achievement.id !== achievement.achievementCategory?.categoryDisplayId && achievement.achievementCategory?.categoryDisplay && !data.flags.some((flag) => notPartOfCategoryDisplayFlags.includes(flag as AchievementFlags)) && (
        <>
          <Headline id="unlock">Part of</Headline>
          <AchievementLink achievement={achievement.achievementCategory.categoryDisplay}/>
        </>
      )}

      {data.prerequisites && data.prerequisites?.length > 0 && (
        <>
          <Headline id="prerequisites">Prerequisites</Headline>
          <ItemList>
            {data.prerequisites.map((prerequisiteId) => {
              const prerequisite = achievement.prerequisites.find(({ id }) => prerequisiteId === id);

              return (
                <li key={prerequisiteId}>{prerequisite ? <AchievementLink achievement={prerequisite}/> : `Unknown achievement ${prerequisiteId}`}</li>
              );
            })}
          </ItemList>
        </>
      )}

      {hasObjectives && (
        // eslint-disable-next-line react-hooks/static-components
        <OptionalCategoryAchievementTable achievements={objectiveAchievements} language={language}>
          {(categoryAchievementTable, columnSelect) => (
            <>
              <Headline id="objectives" actions={(
                <FlexRow>
                  <AchievementProgressShareButton achievementId={achievementId}/>
                  {Bits && <ColumnSelect table={Bits}/>}
                  {columnSelect}
                </FlexRow>
              )}
              >
                <Trans id="achievement.objectives"/>
              </Headline>
              {data.requirement && (
                <Gw2Markup markup={data.requirement.replace(/( |^)\/?( |$)/g, `$1${data.tiers[data.tiers.length - 1].count}$2`)} as="p"/>
              )}

              {Bits && (
                <Bits.Table>
                  <Bits.Column id="index" title="Index" small align="right" hidden>{(_, index) => index}</Bits.Column>
                  <Bits.Column id="type" title="Type" small hidden>{({ type }) => type}</Bits.Column>
                  <Bits.Column id="objective" title="Objective">
                    {(bit, index) => {
                      switch(bit.type) {
                        case 'Item': {
                          const item = items.find(({ id }) => id === bit.id);
                          return item ? (<ItemLink item={item}/>) : <UnknownItem id={bit.id}/>;
                        }
                        case 'Skin': {
                          const skin = skins.find(({ id }) => id === bit.id);
                          return skin ? (<SkinLink skin={skin}/>) : `Unknown skin ${bit.id}`;
                        }
                        case 'Minipet': {
                          const mini = minis.find(({ id }) => id === bit.id);
                          return mini ? (<MiniLink mini={mini}/>) : `Unknown minipet ${bit.id}`;
                        }
                        case 'Text':
                          return bit.text || `Unknown Objective #${index + 1}`;
                        default:
                          return `Unknown Objective #${index + 1}`;
                      }
                    }}
                  </Bits.Column>
                  <Bits.Column id="text" title={<Trans id="achievement.hint"/>} hidden={!anyObjectiveHasHint}>{({ type, text }) => type !== 'Text' && <span style={{ color: 'var(--color-text-muted)' }}>{text}</span>}</Bits.Column>
                  {!fixedRevision && (
                    <Bits.DynamicColumns id="progress" title="Account Progress" headers={<AccountAchievementProgressHeader/>}>
                      {(_, index) => <AccountAchievementProgressRow achievement={achievement} bitId={index}/>}
                    </Bits.DynamicColumns>
                  )}
                  {!fixedRevision && !!snapshots && (
                    <Bits.DynamicColumns id="snapshots" title="Shared Progress" headers={snapshots.map(([account]) => (<DataTableClientColumn key={account} id={`snapshot:${account}`} small sortable>{account} <Icon icon="legendary"/></DataTableClientColumn>))}>
                      {(_, index) => <AccountAchievementProgressSnapshotRow snapshots={snapshots} achievement={achievement} bitId={index}/>}
                    </Bits.DynamicColumns>
                  )}
                </Bits.Table>
              )}

              {categoryAchievementTable}
            </>
          )}
        </OptionalCategoryAchievementTable>
      )}

      <Headline id="tiers" actions={!hasObjectives && <AchievementProgressShareButton achievementId={achievementId}/>}>
        <Trans id="achievement.tiers"/>
      </Headline>
      <TierTable achievement={data} showAccounts={!fixedRevision} snapshots={snapshots} translations={tierTableTranslations}/>

      {data.rewards && (
        <>
          <Headline id="rewards">Rewards</Headline>
          <ItemList>
            {data.rewards.map((reward, index) => {
              const key = `${reward.type}-${index}`;
              switch(reward.type) {
                case 'Coins':
                  return (<li key={key}><FlexRow><span className={styles.listIcon}><Icon icon="coins"/></span> <Coins value={reward.count!}/></FlexRow></li>);
                case 'Mastery':
                  return (
                    <li key={key}>
                      <FlexRow>
                        <span className={styles.listIcon} style={reward.region ? { '--icon-color': MasteryColors[reward.region], 'backgroundColor': `${MasteryColors[reward.region]}22` } : undefined}><Icon icon="mastery"/></span>
                        <Mastery mastery={reward.region}/>
                      </FlexRow>
                    </li>
                  );
                case 'Title': {
                  const title = titles.find(({ id }) => id === reward.id);
                  return (
                    <li key={key}>
                      <FlexRow>
                        <span className={styles.listIcon}>
                          <Icon icon="title"/>
                        </span>
                        {title ? <Gw2Markup markup={localizedName(title, language)} as="span"/> : `Unknown (${reward.id})` }
                      </FlexRow>
                    </li>
                  );
                }
                case 'Item': {
                  const item = items.find(({ id }) => id === reward.id);
                  return (
                    <li key={key}>
                      {item ? (<ItemLink item={item}/>) : <UnknownItem id={reward.id}/>}
                      {reward.count && reward.count > 1 && (<span>&times;{reward.count}</span>)}
                    </li>
                  );
                }
              }
            })}
          </ItemList>
        </>
      )}

      {achievement.hallOfMonumentsFor.length > 0 && (
        <AchievementTable achievements={achievement.hallOfMonumentsFor} language={language}>
          {(table, actions) => (
            <>
              <Headline id="hall-of-monuments" actions={actions}><Trans id="achievement.hall-of-monuments"/></Headline>
              <p><Trans id="achievement.hall-of-monuments.description"/></p>
              {table}
            </>
          )}
        </AchievementTable>
      )}

      {achievement.prerequisiteFor.length > 0 && (
        <>
          <Headline id="prerequisiteFor">Prerequisite For</Headline>
          <ItemList>
            {achievement.prerequisiteFor.map((prerequisite) => (
              <li key={prerequisite.id}><AchievementLink achievement={prerequisite}/></li>
            ))}
          </ItemList>
        </>
      )}

      <Headline id="history"><Trans id="revisions.history"/></Headline>
      <RevisionTable revisions={achievement.history.map(({ revision }) => revision)}
        currentRevisionId={revision.id} fixedRevision={fixedRevision}
        link={({ revisionId, children }) => (<AchievementLink achievement={achievement} revision={revisionId} icon="none">{children}</AchievementLink>)}/>

      <Headline id="data">Data</Headline>
      <Json data={data}/>
      <PageView page="achievement" pageId={achievementId}/>
    </DetailLayout>
  );
}
