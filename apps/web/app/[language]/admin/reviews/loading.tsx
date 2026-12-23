import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function AdminReviewsLoading() {
  const user = <Skeleton width={100}/>;
  const date = <Skeleton width={120}/>;

  return (
    <PageLayout>
      <Headline id="reviews">Reviews</Headline>

      <SkeletonTable rows={10} columns={[
        { title: 'Queue', cell: <Skeleton width={120}/> },
        { title: 'State', cell: <Skeleton width={80}/> },
        { title: 'Created by', cell: user },
        { title: 'Created at', cell: date },
        { title: 'Reviewed by', cell: user },
        { title: 'Reviewed at', cell: date },
      ]}/>
    </PageLayout>
  );
}
