import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function StatusDatabaseLoading() {
  return (
    <PageLayout>
      <Headline id="db">Database</Headline>
      <p><Skeleton/></p>
      <SkeletonTable rows={10} columns={['Table', 'Row Estimate', 'Size (Data)', 'Size (Index)', 'Total Size']}/>
    </PageLayout>
  );
}
