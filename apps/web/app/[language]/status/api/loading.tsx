import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function StatusApiLoading() {
  return (
    <PageLayout>
      <Headline id="api-status">Guild Wars 2 API Status</Headline>
      <p><Skeleton width={400}/></p>

      <Headline id="status-codes">Status Codes</Headline>
      <Skeleton width="100%"/>

      <Headline id="endpoints">Endpoints</Headline>
      <SkeletonTable rows={10} columns={['Endpoint', 'Avg. Response Time', 'Requests', 'Errors']}/>
    </PageLayout>
  );
}
