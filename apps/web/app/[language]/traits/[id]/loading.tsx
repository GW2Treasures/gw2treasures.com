import DetailLayout from '@/components/Layout/DetailLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function LoadingTrait() {
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb={<>Trait <Skeleton width={160}/></>} icon={<Skeleton width={48} height={48}/>} infobox={<Skeleton width="100%" height={240}/>}>
      <p><Skeleton width={480}/></p>
      <p><Skeleton width={160}/></p>

      <Headline id="data">Data</Headline>
      <Skeleton width="100%" height={400}/>
    </DetailLayout>
  );
}
