import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { cache } from '@/lib/cache';
import { linkProperties } from '@/lib/linkProperties';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import { createItemTable, LegendaryItemDataTable } from '../table';
import { PageView } from '@/components/PageView/PageView';
import { createMetadata } from '@/lib/metadata';

const ignoredItems: number[] = [
  // 95093, // Legendary Equipment Unlocked!
];

const loadItems = cache(async () => {
  const db = await database();
  const items = await db.item.findMany({
    where: {
      type: { in: ['UpgradeComponent'] },
      legendaryArmoryMaxCount: { not: null },
      id: { notIn: ignoredItems },
    },
    select: {
      ...linkProperties,
      type: true, subtype: true,
      legendaryArmoryMaxCount: true
    },
    orderBy: { subtype: 'asc' }
  });

  return items;
}, ['legendary-upgrades'], { revalidate: 60 * 60 });

export default async function LegendaryUpgradesPage() {
  const language = await getLanguage();


  const items = await loadItems();
  const Items = createItemTable(items);

  return (
    <>
      <Description actions={<ColumnSelect table={Items}/>}>
        <Trans id="legendary-armory.upgrades.description"/>
      </Description>
      <LegendaryItemDataTable language={language} table={Items}/>
      <PageView page="legendary/upgrades"/>
    </>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('legendary-armory.upgrades.title'),
    description: t('legendary-armory.upgrades.description'),
  };
});
