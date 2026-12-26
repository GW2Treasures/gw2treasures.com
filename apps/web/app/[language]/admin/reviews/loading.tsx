import { PageLayout } from '@/components/Layout/PageLayout';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function AdminReviewsLoading() {
  return (
    <PageLayout>
      <Headline id="reviews">Reviews</Headline>
      <SkeletonTable rows={10} columns={['Queue', 'State', 'Created by', 'Created at', 'Reviewed by', 'Reviewed at']}/>
    </PageLayout>
  );
}
