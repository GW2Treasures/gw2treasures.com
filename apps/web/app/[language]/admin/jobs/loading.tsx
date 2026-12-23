import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function AdminJobsLoading() {
  return (
    <PageLayout>
      <Headline id="apps">Queue Job</Headline>
      <Skeleton width="100%" height={160}/>
    </PageLayout>
  );
}
