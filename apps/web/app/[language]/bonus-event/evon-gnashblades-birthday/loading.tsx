import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';
import { Description } from '@/components/Layout/Description';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

const approvals = (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <Skeleton width={48}/>
    <Skeleton width={32} height={32}/>
  </div>
);

const material = (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <Skeleton width={48}/>
    <SkeletonLink/>
  </div>
);

export default function EvonGnashbladesBirthdayLoading() {
  return (
    <HeroLayout color="#dacaa1" hero={<Headline id="birthday">Evon Gnashblade’s “Birthday” celebration</Headline>}>
      <Description>
        Experience a special Black Lion Trading Company event as Captain Evon Gnashblade invites you to a unique “birthday” celebration in Lion’s Arch. You don’t give Evon gifts on his “birthday”—instead, he provides deep discounts and spectacular offers! It’s an opportunity you can’t afford to miss!
        <ExternalLink href="https://www.guildwars2.com/en/news/the-gnashbash-birthday-celebration-returns/">Read more on guildwars2.com</ExternalLink>
      </Description>

      <Headline id="materials" actions={<ColumnSelectLoading/>}>Material Exchange</Headline>
      <p>Head to the <b>Black Lion &quot;Birthday&quot; Manager</b> at The Vaults in Lion&apos;s Arch to exchange materials for items. Each purchase has a total limit per account during the event.</p>

      <SkeletonTable
        icons
        rows={10}
        columns={[
          'Item',
          { title: 'Approvals', cell: approvals },
          { title: 'Material', cell: material },
          { title: 'Material Buy Price (total)', align: 'right', cell: <Skeleton width={96}/> },
          { title: 'Material Sell Price (total)', align: 'right', cell: <Skeleton width={96}/> },
          { title: 'Purchase Limit', align: 'right', cell: <Skeleton width={32}/> },
        ]}/>
    </HeroLayout>
  );
}
