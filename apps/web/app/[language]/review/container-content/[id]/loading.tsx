import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function LoadingReviewContainerContent() {
  return (
    <HeroLayout hero={<Headline id="queue">Review Container Content</Headline>} color="#3f51b5">
      <p><Skeleton width={320}/></p>

      <Headline id="item">Item</Headline>
      <SkeletonLink/>

      <Headline id="content">Content</Headline>
      <SkeletonTable icons columns={['Change', 'Item', 'Item Id', 'Quantity', 'Chance']}/>
    </HeroLayout>
  );
}
