import { AchievementLink } from '@/components/Achievement/AchievementLink';
import { Gw2AccountBodyCells, Gw2AccountHeaderCells } from '@/components/Gw2Api/Gw2AccountTableCells';
import { Trans } from '@/components/I18n/Trans';
import { ItemLink } from '@/components/Item/ItemLink';
import { Description } from '@/components/Layout/Description';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { TableFilterButton, TableFilterProvider, TableFilterRow, type TableFilterDefinition } from '@/components/Table/TableFilter';
import { cache } from '@/lib/cache';
import { linkProperties, linkPropertiesWithoutRarity } from '@/lib/linkProperties';
import { localizedName } from '@/lib/localizedName';
import { createMetadata } from '@/lib/metadata';
import { PageView } from '@/components/PageView/PageView';
import { database } from '@/lib/database';
import { getLanguage, getTranslate } from '@/lib/translate';
import type { Language } from '@gw2treasures/database';
import { ChatlinkType, encodeChatlink } from '@gw2/chatlink';
import { isDefined } from '@gw2treasures/helper/is';
import { Icon } from '@gw2treasures/ui';
import { DropDown } from '@gw2treasures/ui/components/DropDown/DropDown';
import { Button, LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { CopyButton } from '@gw2treasures/ui/components/Form/Buttons/CopyButton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { MenuList } from '@gw2treasures/ui/components/Layout/MenuList';
import { Separator } from '@gw2treasures/ui/components/Layout/Separator';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { requiredScopes, type RelicSet } from '../helper';
import { createItemTable, LegendaryItemDataTable } from '../table';
import ogImage from './og.png';
import { RelicUnlockCell } from './page.client';

// item id of the legendary relic
const legendaryRelicId = 101582;

// all the achievements are in this category
const rareCollectionsAchievementCategoryId = 75;

// core relics are always unlocked
// SotO relics are unlocked if the account has access to SotO
// other relics need to be unlocked bit by bit
const knownAchievements: Record<number, RelicSet | undefined> = {
  7685: { order: 1, access: 'Core' }, // Relics—Core Set 1
  8550: { order: 2, access: 'Core' }, // Relics—Core Set 2
  7686: { order: 10, access: 'SecretsOfTheObscure' }, // Relics—Secrets of the Obscure Set 1
  7684: { order: 11, access: 'SecretsOfTheObscure' }, // Relics—Secrets of the Obscure Set 2
  7960: { order: 12, access: 'SecretsOfTheObscure' }, // Relics—Secrets of the Obscure Set 3
  8363: { order: 20, access: 'JanthirWilds' }, // Relics—Janthir Wilds Set 1
  8446: { order: 21, access: 'JanthirWilds' }, // Relics—Janthir Wilds Set 2
  8725: { order: 22, access: 'JanthirWilds' }, // Relics—Janthir Wilds Set 3
  // TODO: add access (blocked by https://github.com/gw2-api/issues/issues/118)
  8959: { order: 30, access: undefined }, // Relics—Visions of Eternity Set 1
  9101: { order: 31, access: undefined }, // Relics—Visions of Eternity Set 2
  9266: { order: 32, access: undefined }, // Relics—Visions of Eternity Set 3
  9361: { order: 33, access: undefined }, // Relics—Visions of Eternity Set 4
};

const loadItems = cache(async () => {
  const db = await database();
  const items = await db.item.findMany({
    where: { id: legendaryRelicId },
    select: {
      ...linkProperties,
      type: true, subtype: true,
      legendaryArmoryMaxCount: true
    }
  });

  return items;
}, ['legendary-relic'], { revalidate: 60 * 60 });

const loadAchievements = cache(async () => {
  const db = await database();
  const achievements = await db.achievement.findMany({
    where: {
      OR: [
        // either its an achievement starting with `Relics—` (i.e. "Relics—Core Set 1") in the rare collections category
        { name_en: { startsWith: 'Relics—%' }, achievementCategoryId: rareCollectionsAchievementCategoryId },
        // or its one of the known achievements
        { id: { in: Object.keys(knownAchievements).map(Number) }}
      ]
    },
    select: {
      ...linkPropertiesWithoutRarity,
      flags: true,
      prerequisitesIds: true,
      bits: { where: { type: 'Item' }, orderBy: { index: 'asc' }, select: { index: true, text_de: true, text_en: true, text_es: true, text_fr: true, item: { select: linkProperties }}},
    },
    orderBy: { id: 'asc' },
  });

  return achievements;
}, ['legendary-relics'], { revalidate: 60 * 60 });

function achievementsToRelics(achievements: Awaited<ReturnType<typeof loadAchievements>>, language: Language) {
  return achievements.flatMap((achievement) => {
    const set = knownAchievements[achievement.id];

    return achievement.bits.map(({ index, item, ...bit }) => item
      ? { bitId: index, item, achievement, set, hint: bit[`text_${language}`] }
      : undefined
    );
  }).filter(isDefined);
}

export default async function LegendaryRelicsPage() {
  const language = await getLanguage();
  const [items, achievements] = await Promise.all([
    loadItems(),
    loadAchievements(),
  ]);

  const Items = createItemTable(items);

  const relics = achievementsToRelics(achievements, language);
  const Relics = createDataTable(relics, ({ item }) => item.id);

  const relicSetFilter: TableFilterDefinition[] = achievements.toSorted((a, b) => (knownAchievements[a.id]?.order ?? 0) - (knownAchievements[b.id]?.order ?? 0)).map((achievement) => ({
    id: achievement.id,
    name: normalizeSetName(localizedName(achievement, language)),
    rowIndexes: relics.map(({ achievement }, index) => [achievement.id, index] as const)
      .filter(([ achievementId ]) => achievement.id === achievementId)
      .map(([, index]) => index)
  }));

  return (
    <>
      <Description actions={<ColumnSelect table={Items}/>}>
        <Trans id="legendary-armory.relics.description"/>
      </Description>
      <LegendaryItemDataTable language={language} table={Items}/>

      <TableFilterProvider filter={relicSetFilter}>
        <Headline id="unlocks" actions={[<TableFilterButton key="filter" totalCount={relics.length}/>, <ColumnSelect key="columsn" table={Relics}/>]}>
          <Trans id="legendary-armory.relics.unlocks"/>
        </Headline>
        <p><Trans id="legendary-armory.relics.unlocks.description"/></p>
        <Relics.Table initialSortBy="set" rowFilter={TableFilterRow}>
          <Relics.Column id="id" title={<Trans id="itemTable.column.id"/>} small hidden align="right">{({ item }) => item.id}</Relics.Column>
          <Relics.Column id="relic" title={<Trans id="legendary-armory.relic"/>} fixed>
            {({ item }) => <ItemLink item={item}/>}
          </Relics.Column>
          <Relics.Column id="set" title={<Trans id="legendary-armory.set"/>} nowrap sortBy={({ set, achievement }) => set?.order ?? achievement.id}>
            {({ achievement }) => <AchievementLink achievement={achievement}>{normalizeSetName(localizedName(achievement, language))}</AchievementLink>}
          </Relics.Column>
          <Relics.Column id="hint" title={<Trans id="achievement.hint"/>} sortBy="hint">
            {({ hint }) => hint && <span style={{ color: 'var(--color-text-muted)' }}>{hint}</span>}
          </Relics.Column>
          <Relics.DynamicColumns id="account-unlock" title="Account Unlocks" headers={<Gw2AccountHeaderCells small requiredScopes={requiredScopes}/>}>
            {({ achievement, bitId, set }) => <Gw2AccountBodyCells requiredScopes={requiredScopes}><RelicUnlockCell achievement={achievement} bitId={bitId} set={set}/></Gw2AccountBodyCells>}
          </Relics.DynamicColumns>
          <Relics.Column id="actions" title="" small fixed>
            {({ item, achievement }) => (
              <DropDown button={<Button iconOnly appearance="menu"><Icon icon="more"/></Button>} preferredPlacement="right-start">
                <MenuList>
                  <LinkButton appearance="menu" icon="eye" href={`/item/${item.id}`}>View Item</LinkButton>
                  <CopyButton appearance="menu" icon="chatlink" copy={encodeChatlink(ChatlinkType.Item, item.id)}><Trans id="chatlink.copy"/></CopyButton>
                  <LinkButton appearance="menu" icon="external" external href={`https://wiki.guildwars2.com/index.php?title=Special%3ASearch&search=${encodeURIComponent(encodeChatlink(ChatlinkType.Item, item.id))}&go=Go`} target="wiki" rel="noreferrer noopener">Wiki</LinkButton>
                  <LinkButton appearance="menu" icon="external" external href={`https://api.guildwars2.com/v2/items/${item.id}?v=latest`} target="_blank" rel="noreferrer noopener">API</LinkButton>
                  <Separator/>
                  <LinkButton appearance="menu" icon="eye" href={`/achievement/${achievement.id}`}>View Achievement</LinkButton>
                  <LinkButton appearance="menu" icon="external" external href={`https://api.guildwars2.com/v2/achievements/${achievement.id}?v=latest`} target="_blank" rel="noreferrer noopener">API</LinkButton>
                </MenuList>
              </DropDown>
            )}
          </Relics.Column>
        </Relics.Table>
      </TableFilterProvider>
      <PageView page="legendary/relics"/>
    </>
  );
}

export const generateMetadata = createMetadata(async () => {
  const language = await getLanguage();
  const t = getTranslate(language);

  return {
    title: t('legendary-armory.relics.title'),
    description: t('legendary-armory.relics.description'),
    image: ogImage,
  };
});

/** Remove common prefix from set names */
function normalizeSetName(name: string) {
  // remove prefix for de, en, es, fr
  const withoutPrefix = name.replace(/^(Relikte – |Relics—|Reliquias(—|: )|Reliques\u00A0: )/, '');

  // uppercase first letter
  return withoutPrefix.charAt(0).toUpperCase() + withoutPrefix.slice(1);
}
