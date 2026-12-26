import { EntityIcon } from '@/components/Entity/EntityIcon';
import { EntityIconMissing } from '@/components/Entity/EntityIconMissing';
import { FormatNumber } from '@/components/Format/FormatNumber';
import { GliderAccountUnlockCell, requiredScopes } from '@/components/Glider/unlock-cell';
import { Gw2AccountBodyCells, Gw2AccountHeaderCells } from '@/components/Gw2Api/Gw2AccountTableCells';
import { Trans } from '@/components/I18n/Trans';
import { ItemLink } from '@/components/Item/ItemLink';
import { ItemList } from '@/components/ItemList/ItemList';
import { Description } from '@/components/Layout/Description';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { cache } from '@/lib/cache';
import { linkProperties } from '@/lib/linkProperties';
import { compareLocalizedName, localizedName } from '@/lib/localizedName';
import { createMetadata } from '@/lib/metadata';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import type { Language } from '@gw2treasures/database';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { Tip } from '@gw2treasures/ui/components/Tip/Tip';
import { PageView } from '@/components/PageView/PageView';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getGliders = cache(async (language: Language) => {
  const db = await database();
  return db.glider.findMany({
    select: {
      id: true,
      name_de: language === 'de',
      name_en: language === 'en',
      name_es: language === 'es',
      name_fr: language === 'fr',
      icon: true,
      unlocks: true,
      unlockedByItems: { select: linkProperties },
    },
    orderBy: { order: 'asc' }
  });
}, ['gliders'], { revalidate: 60 });

export default async function GlidersPage() {
  const language = await getLanguage();
  const gliders = await getGliders(language);

  const Gliders = createDataTable(gliders, ({ id }) => id);

  return (
    <>
      <Description actions={<ColumnSelect table={Gliders}/>}>
        <Trans id="gliders.description"/>
      </Description>
      <Gliders.Table>
        <Gliders.Column id="id" title={<Trans id="itemTable.column.id"/>} align="right" small hidden>
          {({ id }) => id}
        </Gliders.Column>
        <Gliders.Column id="name" title={<Trans id="itemTable.column.name"/>} sort={compareLocalizedName(language)}>
          {(glider) => <FlexRow>{glider.icon ? <EntityIcon icon={glider.icon} size={32}/> : <EntityIconMissing size={32}/>} {localizedName(glider, language)}</FlexRow>}
        </Gliders.Column>
        <Gliders.Column id="items" title={<Trans id="navigation.items"/>}>
          {({ unlockedByItems }) => (
            <ItemList singleColumn>
              {unlockedByItems.map((item) => (<li key={item.id}><ItemLink item={item}/></li>))}
            </ItemList>
          )}
        </Gliders.Column>
        <Gliders.Column id="unlocks" title="Unlocks" align="right" small hidden sortBy="unlocks">
          {({ unlocks }) => unlocks && <Tip tip="Data provided by gw2efficiency"><FormatNumber value={Math.round(unlocks * 1000) / 10} unit="%"/></Tip>}
        </Gliders.Column>
        <Gliders.DynamicColumns id="unlock" title={<Trans id="colors.unlocks"/>} headers={<Gw2AccountHeaderCells requiredScopes={requiredScopes} small/>}>
          {({ id }) => (
            <Gw2AccountBodyCells requiredScopes={requiredScopes}><GliderAccountUnlockCell gliderId={id}/></Gw2AccountBodyCells>
          )}
        </Gliders.DynamicColumns>
      </Gliders.Table>
      <PageView page="gliders"/>
    </>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('gliders'),
    description: t('gliders.description'),
  };
});
