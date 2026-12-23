import DetailLayout from '@/components/Layout/DetailLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';

export default function LoadingGuildUpgrade() {
  return (
    <DetailLayout title={<Skeleton/>} breadcrumb="Guild Upgrade" icon={<Skeleton width={48} height={48}/>}><Skeleton/></DetailLayout>
  );
}
