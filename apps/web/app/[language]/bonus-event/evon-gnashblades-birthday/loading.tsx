import { Description } from '@/components/Layout/Description';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function EvonGnashbladesBirthdayLoading() {
  return (
    <HeroLayout color="#dacaa1" hero={<Headline id="birthday">Evon Gnashblade’s “Birthday” celebration</Headline>}>
      <Description>
        Experience a special Black Lion Trading Company event as Captain Evon Gnashblade invites you to a unique “birthday” celebration in Lion’s Arch. You don’t give Evon gifts on his “birthday”—instead, he provides deep discounts and spectacular offers! It’s an opportunity you can’t afford to miss!
      </Description>

      <Headline id="materials" actions={<ColumnSelectLoading/>}>Material Exchange</Headline>
      <p><Skeleton width="100%"/></p>
      <SkeletonTable icons rows={10} columns={['Item', 'Approvals', 'Material', 'Material Buy Price (total)', 'Material Sell Price (total)', 'Purchase Limit']}/>
    </HeroLayout>
  );
}
