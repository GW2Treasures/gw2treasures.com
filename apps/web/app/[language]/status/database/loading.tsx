import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function StatusDatabaseLoading() {
  const size = <Skeleton width={64}/>;

  return (
    <PageLayout>
      <Headline id="db">Database</Headline>
      <p>Total Size: <Skeleton width={64}/>.</p>
      <SkeletonTable rows={10} columns={[
        { title: 'Table', cell: <Skeleton/> },
        { title: 'Row Estimate', cell: size, align: 'right' },
        { title: 'Size (Data)', cell: size, align: 'right' },
        { title: 'Size (Index)', cell: size, align: 'right' },
        { title: 'Total Size', cell: size, align: 'right' },
      ]}/>
    </PageLayout>
  );
}
