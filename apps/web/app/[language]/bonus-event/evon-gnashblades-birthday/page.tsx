import { FormatNumber } from '@/components/Format/FormatNumber';
import { ItemLink } from '@/components/Item/ItemLink';
import { Description } from '@/components/Layout/Description';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { ResetTimer } from '@/components/Reset/ResetTimer';
import { cache } from '@/lib/cache';
import { linkProperties } from '@/lib/linkProperties';
import { database } from '@/lib/database';
import { groupById } from '@gw2treasures/helper/group-by';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { createDataTable } from '@gw2treasures/ui/components/Table/DataTable';
import { globalColumnRenderer as itemTableColumn } from '@/components/ItemTable/columns';
import { ColumnSelect } from '@/components/Table/ColumnSelect';
import { Trans } from '@/components/I18n/Trans';
import { Icon } from '@gw2treasures/ui';
import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';
import ogImage from './og.png';
import { PageView } from '@/components/PageView/PageView';
import { Notice } from '@gw2treasures/ui/components/Notice/Notice';
import { createMetadata } from '@/lib/metadata';
import { getLanguage } from '@/lib/translate';
import { BonusEvent, getBonusEvent } from '../bonus-events';
import { AchievementTable } from '@/components/Achievement/AchievementTable';
import { achievementTableInclude } from '@/components/Achievement/AchievementTable.data';
import { now } from '@/lib/now';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const approvalItemId = 106773;

const data = [
  { itemId: 110420, materialId: 19685, quantity: 250, purchaseLimit: 1, gemPrice: null, approvals: 20 }, // Party Crown Skin
  { itemId: 106797, materialId: 24294, quantity: 250, purchaseLimit: 1, gemPrice: null, approvals: 20 }, // Party Hat Skin
  { itemId: 79696, materialId: 19735, quantity: 250, purchaseLimit: 1, gemPrice: null, approvals: 8 }, // Guaranteed Wardrobe Unlock
  { itemId: 92209, materialId: 24356, quantity: 250, purchaseLimit: 1, gemPrice: 500, approvals: 8 }, // Build Template Expansion
  { itemId: 92203, materialId: 24341, quantity: 250, purchaseLimit: 1, gemPrice: 500, approvals: 8 }, // Equipment Template Expansion
  { itemId: 82060, materialId: 19747, quantity: 50, purchaseLimit: 5, gemPrice: null, approvals: 1 }, // Black Lion Booster
  { itemId: 86694, materialId: 19684, quantity: 250, purchaseLimit: 5, gemPrice: null, approvals: 2 }, // Black Lion Statuette
  { itemId: 19980, materialId: 19709, quantity: 150, purchaseLimit: 3, gemPrice: 87, approvals: 3 }, // Black Lion Chest Key
  // { itemId: 86181, approvals: 1 } // Bead of Liquid Karma
];

const achievementCategoryId = 473; // Gnashbash "Birthday" Celebration

const loadItems = cache(async function loadItems() {
  const db = await database();
  const itemIds = data.flatMap(({ itemId, materialId }) => materialId ? [itemId, materialId] : itemId);

  const items = await db.item.findMany({
    where: { id: { in: [approvalItemId, ...itemIds] }},
    select: {
      ...linkProperties,
      tpTradeable: true, tpCheckedAt: true,
      buyPrice: true, buyQuantity: true,
      sellPrice: true, sellQuantity: true,
      tpHistory: { orderBy: { time: 'asc' }}
    },
  });

  return Object.fromEntries(groupById(items).entries());
}, ['evon-gnashblades-birthday'], { revalidate: 60 * 60 });

// const loadObjective = cache(async function loadObjective() {
//   const objective = await db.wizardsVaultObjective.findUnique({
//     where: { id: 290 }
//   });

//   return objective!;
// }, ['evon-gnashblades-birthday-objective'], { revalidate: 60 * 60 * 24 });

const loadAchievements = cache(async function loadAchievements() {
  const db = await database();
  const achievements = await db.achievement.findMany({
    where: { achievementCategoryId },
    include: achievementTableInclude,
  });

  return achievements;
}, ['evon-gnashblades-birthday-achievements'], { revalidate: 60 * 60 * 24 });

export default async function EventPage() {
  const language = await getLanguage();
  const [items, achievements] = await Promise.all([loadItems(), loadAchievements() /*, loadObjective()*/]);
  const Exchange = createDataTable(data, (_, index) => index);

  const currentTime = await now();
  const event = getBonusEvent(BonusEvent.EvonGnashbladesBirthday);
  const isActive = event && event.startsAt < currentTime && event.endsAt > currentTime;

  return (
    <HeroLayout color="#dacaa1" hero={<Headline id="birthday">Evon Gnashblade’s “Birthday” celebration</Headline>}>
      {!isActive && <Notice>This bonus event is currently not active.</Notice>}

      <Description actions={isActive && <>Time remaining: <ResetTimer reset={event.endsAt}/></>}>
        Experience a special Black Lion Trading Company event as Captain Evon Gnashblade invites you to a unique “birthday” celebration in Lion’s Arch. You don’t give Evon gifts on his “birthday”—instead, he provides deep discounts and spectacular offers! It’s an opportunity you can’t afford to miss!
        <ExternalLink href="https://www.guildwars2.com/en/news/the-gnashbash-birthday-celebration-returns/">Read more on guildwars2.com</ExternalLink>
      </Description>

      <Headline id="materials" actions={<ColumnSelect table={Exchange}/>}>Material Exchange</Headline>
      <p>Head to the <b>Black Lion &quot;Birthday&quot; Manager</b> at The Vaults in Lion&apos;s Arch to exchange materials for items. Each purchase has a total limit per account during the event.</p>

      <Exchange.Table>
        <Exchange.Column title="Item" id="item">{({ itemId }) => <ItemLink item={items[itemId]}/>}</Exchange.Column>
        <Exchange.Column title="Approvals" id="approvals">
          {({ approvals }) => (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
              <span>
                <span style={{ fontFeatureSettings: '"tnum"', minWidth: '3ch', display: 'inline-block', textAlign: 'right' }}>{approvals}</span>
                {' × '}
              </span>
              <ItemLink item={items[approvalItemId]}>{null}</ItemLink>
            </div>
          )}
        </Exchange.Column>
        <Exchange.Column title="Material" id="material">
          {({ materialId, quantity }) => (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
              <span>
                <span style={{ fontFeatureSettings: '"tnum"', minWidth: '3ch', display: 'inline-block', textAlign: 'right' }}>{quantity}</span>
                {' × '}
              </span>
              <ItemLink item={items[materialId]}/>
            </div>
          )}
        </Exchange.Column>


        <Exchange.Column id="buyPrice" title={<Trans id="itemTable.column.buyPrice"/>} sortBy={({ materialId }) => items[materialId]?.buyPrice} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.buyPrice(items[materialId], {}, language)}
        </Exchange.Column>
        <Exchange.Column id="buyQuantity" title={<Trans id="itemTable.column.buyQuantity"/>} sortBy={({ materialId }) => items[materialId]?.buyQuantity} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.buyQuantity(items[materialId], {}, language)}
        </Exchange.Column>
        <Exchange.Column id="buyPriceTrend" title={<Trans id="itemTable.column.buyPriceTrend"/>} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.buyPriceTrend(items[materialId], {}, language)}
        </Exchange.Column>

        <Exchange.Column title="Material Buy Price (total)" id="totalBuyPrice" sortBy={({ materialId, quantity }) => items[materialId].buyPrice ? items[materialId].buyPrice * quantity : null} align="right">
          {({ materialId, quantity }) => itemTableColumn.buyPrice({ ...items[materialId], buyPrice: items[materialId].buyPrice ? items[materialId].buyPrice * quantity : null }, {}, language)}
        </Exchange.Column>


        <Exchange.Column id="sellPrice" title={<Trans id="itemTable.column.sellPrice"/>} sortBy={({ materialId }) => items[materialId]?.sellPrice} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.sellPrice(items[materialId], {}, language)}
        </Exchange.Column>
        <Exchange.Column id="sellQuantity" title={<Trans id="itemTable.column.sellQuantity"/>} sortBy={({ materialId }) => items[materialId]?.sellQuantity} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.sellQuantity(items[materialId], {}, language)}
        </Exchange.Column>
        <Exchange.Column id="sellPriceTrend" title={<Trans id="itemTable.column.sellPriceTrend"/>} align="right" hidden>
          {({ materialId }) => items[materialId] && itemTableColumn.sellPriceTrend(items[materialId], {}, language)}
        </Exchange.Column>

        <Exchange.Column title="Material Sell Price (total)" id="totalSellPrice" sortBy={({ materialId, quantity }) => items[materialId].sellPrice ? items[materialId].sellPrice * quantity : null} align="right">
          {({ materialId, quantity }) => itemTableColumn.sellPrice({ ...items[materialId], sellPrice: items[materialId].sellPrice ? items[materialId].sellPrice * quantity : null }, {}, language)}
        </Exchange.Column>


        <Exchange.Column title="Gem Price" id="gemPrice" sortBy="gemPrice" align="right" hidden>
          {({ gemPrice }) => gemPrice ? <FormatNumber value={gemPrice} unit={<Icon icon="gw2t" color="var(--color-focus)"/>}/> : ''}
        </Exchange.Column>

        <Exchange.Column title="Purchase Limit" id="limit" align="right">{({ purchaseLimit }) => <FormatNumber value={purchaseLimit}/>}</Exchange.Column>
      </Exchange.Table>

      <AchievementTable achievements={achievements} language={language}>
        {(table, columnSelect) => (
          <>
            <Headline id="achievements" actions={columnSelect}>Achievements</Headline>
            {table}
          </>
        )}
      </AchievementTable>

      {/* <Headline id="wizards-vault">Wizard&apos;s Vault</Headline>

      <WizardsVaultObjective objective={objective} language={language}/>

      <p style={{ border: '1px solid var(--color-border)', marginTop: 48, padding: 16 }}>
        <Icon icon="wizards-vault"/>{' '}
        Visit the <Link href="/wizards-vault">Wizard&apos;s Vault page</Link> to view all your active Wizard&apos;s Vault objectives.
      </p> */}

      <PageView page="bonus-event/evon-gnashblades-birthday"/>
    </HeroLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Evon Gnashblade’s “Birthday” celebration',
  description: 'Experience a special Black Lion Trading Company event as Captain Evon Gnashblade invites you to a unique “birthday” celebration in Lion’s Arch. You don’t give Evon gifts on his “birthday”—instead, he provides deep discounts and spectacular offers! It’s an opportunity you can’t afford to miss!',
  keywords: ['evon', 'gnashblade', 'birthday', 'material', 'festival', 'event', 'bonus', 'special', 'wizards vault'],
  image: ogImage
});
