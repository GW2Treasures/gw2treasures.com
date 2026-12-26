import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { Separator } from '@gw2treasures/ui/components/Layout/Separator';

export default function LoadingReviewContainerContent() {
  return (
    <HeroLayout hero={<Headline id="queue">Review Container Content</Headline>} color="#3f51b5">
      <p>Review requested by <Skeleton width={100}/> on <Skeleton width={120}/></p>

      <Headline id="item">Item</Headline>
      <SkeletonLink/>

      <Headline id="content">Content</Headline>
      <SkeletonTable columns={[
        { title: 'Change', cell: <Skeleton width={56}/>, small: true },
        { title: 'Item', cell: <SkeletonLink/> },
        { title: 'Item Id', cell: <Skeleton width={48}/> },
        { title: 'Quantity', cell: <Skeleton width={24}/>, align: 'right' },
        { title: 'Chance', cell: <Skeleton width={56}/> },
      ]}/>

      <Headline id="actions">Actions</Headline>
      <FlexRow>
        <Button icon="chevron-right" disabled>Skip</Button>
        <Separator/>
        <Button icon="checkmark" disabled>Approve</Button>
        <Button icon="cancel" disabled>Reject</Button>
      </FlexRow>
    </HeroLayout>
  );
}
