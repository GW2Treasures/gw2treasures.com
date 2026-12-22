import { database } from '@/lib/database';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { WizardVaultObjectives } from './objectives';
import { ErrorBoundary } from 'react-error-boundary';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { Suspense } from 'react';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { PageLayout } from '@/components/Layout/PageLayout';
import { cache } from '@/lib/cache';
import { localizedName } from '@/lib/localizedName';
import { getLanguage, getTranslate, translateMany } from '@/lib/translate';
import ogImage from './wizards-vault-og.png';
import { ItemLink } from '@/components/Item/ItemLink';
import { groupById } from '@gw2treasures/helper/group-by';
import { linkProperties } from '@/lib/linkProperties';
import { createMetadata } from '@/lib/metadata';
import { wizardsVaultObjectiveClientTranslationIds } from './translations';
import { Trans } from '@/components/I18n/Trans';
import { PageView } from '@/components/PageView/PageView';

const ITEM_DAILY_CHEST = 99961;
const ITEM_WEEKLY_CHEST = 100137;

const getData = cache(async () => {
  const db = await database();
  const now = new Date();

  const [season, objectiveWaypoints, items] = await Promise.all([
    db.wizardsVaultSeason.findFirst({
      where: { start: { lte: now }, end: { gt: now }},
    }),

    db.wizardsVaultObjective.findMany({
      where: { waypointId: { not: null }},
      select: { id: true, waypointId: true },
    }).then((waypoints) => waypoints.reduce<Record<number, number>>((map, objective) => ({ ...map, [objective.id]: objective.waypointId! }), {})),

    db.item.findMany({
      where: { id: { in: [ITEM_DAILY_CHEST, ITEM_WEEKLY_CHEST] }},
      select: linkProperties,
    })
  ]);

  return { season, objectiveWaypoints, items };
}, ['wizards-vault-data'], { revalidate: 60 });

export default async function WizardsVaultPage() {
  const language = await getLanguage();
  const { season, objectiveWaypoints, items } = await getData();

  const itemsById = groupById(items);

  const translations = translateMany(wizardsVaultObjectiveClientTranslationIds, language);

  return (
    <PageLayout toc>
      <Headline id="objectives" actions={<LinkButton icon="chevron-right" href="/wizards-vault/objectives" appearance="tertiary"><Trans id="wizards-vault.objectives.all"/></LinkButton>}>
        {season ? localizedName(season, language) : <Trans id="wizards-vault.summary"/>}
      </Headline>
      <ErrorBoundary fallback={<Notice type="error">Unknown error</Notice>}>
        <Suspense fallback={<Skeleton/>}>
          <WizardVaultObjectives seasonEnd={season?.end} objectiveWaypoints={objectiveWaypoints} translations={translations}
            dailyChest={<ItemLink item={itemsById.get(ITEM_DAILY_CHEST)!} icon={24}>{null}</ItemLink>}
            weeklyChest={<ItemLink item={itemsById.get(ITEM_WEEKLY_CHEST)!} icon={24}>{null}</ItemLink>}/>
        </Suspense>
      </ErrorBoundary>
      <PageView page="wizards-vault"/>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = await getTranslate(language);

  return {
    title: { absolute: t('navigation.wizardsVault') },
    description: t('wizards-vault.description'),
    url: '/wizards-vault',
    keywords: ['wizards vault', 'season', 'rewards', 'objectives', 'reset', 'daily', 'weekly', 'special', 'track', 'PvE', 'PvP', 'WvW', 'AA', 'Astral Acclaim'],
    image: ogImage,
  };
});

