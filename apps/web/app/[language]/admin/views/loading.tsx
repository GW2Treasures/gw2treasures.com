import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function AdminViewsLoading() {
  return (
    <PageLayout>
      <Headline id="reviews">Page Views</Headline>
      <Skeleton height={300} width="100%"/>

      <Headline id="most-viewed">Most Viewed</Headline>
      <SkeletonTable rows={10} columns={[
        { title: 'Page', cell: <Skeleton width={100}/> },
        { title: 'ID', cell: <Skeleton width={60}/> },
        { title: 'Views', cell: <Skeleton width={60}/> },
      ]}/>
    </PageLayout>
  );
}
