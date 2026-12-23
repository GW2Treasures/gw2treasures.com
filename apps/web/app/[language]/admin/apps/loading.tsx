import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function AdminAppsLoading() {
  return (
    <PageLayout>
      <Headline id="requests">API Requests</Headline>
      <Skeleton height={300} width="100%"/>

      <Headline id="apps" actions={<ColumnSelectLoading/>}>Applications</Headline>
      <SkeletonTable columns={[
        { title: 'Name', cell: <Skeleton/> },
        { title: 'Owner', cell: <Skeleton width={100}/> },
        { title: 'API key', cell: <Skeleton width={280}/> },
        { title: 'Requests (24h)', cell: <Skeleton width={48}/>, align: 'right' },
        { title: 'Created At', cell: <Skeleton width={120}/>, align: 'right' },
      ]}/>
    </PageLayout>
  );
}
