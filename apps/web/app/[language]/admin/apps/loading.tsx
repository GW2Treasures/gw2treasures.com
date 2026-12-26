import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function AdminAppsLoading() {
  return (
    <PageLayout>
      <Headline id="requests">API Requests</Headline>
      <Skeleton height={300} width="100%"/>

      <Headline id="apps" actions={<ColumnSelectLoading/>}>Applications</Headline>
      <SkeletonTable columns={['Name', 'Owner', 'API key', 'Requests (24h)', 'Created At']}/>
    </PageLayout>
  );
}
