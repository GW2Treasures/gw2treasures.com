import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function LoadingReviewMysticForge() {
  return (
    <HeroLayout hero={<Headline id="queue">Review Mystic Forge</Headline>} color="#3f51b5">
      <p><Skeleton width={320}/></p>

      <Headline id="item">Recipe</Headline>
      <SkeletonTable icons rows={5} columns={['Property', 'New']}/>
    </HeroLayout>
  );
}
