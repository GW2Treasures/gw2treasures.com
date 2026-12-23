import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function AdminViewsLoading() {
  return (
    <PageLayout>
      <Headline id="reviews">Page Views</Headline>
      <Skeleton height={300} width="100%"/>

      <Headline id="most-viewed">Most Viewed</Headline>
      <SkeletonTable rows={10} columns={['Page', 'ID', 'Views']}/>
    </PageLayout>
  );
}
