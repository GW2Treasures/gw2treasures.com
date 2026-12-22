import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { cache } from '@/lib/cache';
import { linkProperties } from '@/lib/linkProperties';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { createItemTable, LegendaryItemDataTable } from '../table';
import { TableFilterButton, TableFilterProvider, type TableFilterDefinition } from '@/components/Table/TableFilter';
import type { SubType } from '@/components/Item/ItemType.types';
import { PageView } from '@/components/PageView/PageView';
import { createMetadata } from '@/lib/metadata';

const loadItems = cache(async () => {
  const db = await database();
  const items = await db.item.findMany({
    where: { type: 'Weapon', legendaryArmoryMaxCount: { not: null }},
    select: {
      ...linkProperties,
      type: true, subtype: true,
      legendaryArmoryMaxCount: true
    }
  });

  return items;
}, ['legendary-weapons'], { revalidate: 60 * 60 });

export default async function LegendaryWeaponsPage() {
  const language = await getLanguage();
  const t = getTranslate(language);


  const items = await loadItems();
  const Items = createItemTable(items);

  const types = Array.from(new Set(items.map(({ type, subtype }) => `${type}.${subtype}`))) as (`Weapon.${SubType<'Weapon'>}`)[];
  const weaponFilter: TableFilterDefinition[] = types.map((type) => ({
    id: type,
    name: t(`item.type.short.${type}`),
    rowIndexes: items.map(({ type, subtype }, index) => [`${type}.${subtype}`, index] as const)
      .filter(([ itemType ]) => type === itemType)
      .map(([, index]) => index)
  })).sort((a, b) => a.name.localeCompare(b.name));

  return (
    <TableFilterProvider filter={weaponFilter}>
      <Notice icon="eye" index={false}>This is a preview page and more features will be added in the future.</Notice>
      <Description actions={[<TableFilterButton key="filter" totalCount={items.length}/>, <ColumnSelect key="columns" table={Items}/>]}>
        <Trans id="legendary-armory.weapons.description"/>
      </Description>
      <LegendaryItemDataTable language={language} table={Items} filtered/>
      <PageView page="legendary/weapons"/>
    </TableFilterProvider>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('legendary-armory.weapons.title'),
    description: t('legendary-armory.weapons.description'),
  };
});
