import { Trans } from '@/components/I18n/Trans';
import DetailLayout from '@/components/Layout/DetailLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';

export default function LoadingProfession() {
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb={<Trans id="profession"/>} icon={<Skeleton width={48} height={48}/>}><Skeleton/></DetailLayout>
  );
}
