import DetailLayout from '@/components/Layout/DetailLayout';
import { Trans } from '@/components/I18n/Trans';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function LoadingCurrency() {
  // `Breadcrumb` needs the base url at runtime, so the loading state only shows the label
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb={<Trans id="currency"/>} icon={<Skeleton width={48} height={48}/>}>
      <p><Skeleton width={480}/></p>

      <Headline id="wallet">Wallet</Headline>
      {/* depending on the user this is a table or a login notice */}
      <Skeleton width={320}/>
    </DetailLayout>
  );
}
