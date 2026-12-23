import DetailLayout from '@/components/Layout/DetailLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function LoadingGuildUpgrade() {
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb="Guild Upgrade" icon={<Skeleton width={48} height={48}/>}>
      <p><Skeleton width={480}/></p>

      <Headline id="data">Data</Headline>
      <Skeleton width="100%" height={400}/>
    </DetailLayout>
  );
}
