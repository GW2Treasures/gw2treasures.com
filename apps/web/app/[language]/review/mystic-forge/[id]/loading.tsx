import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import { Separator } from '@gw2treasures/ui/components/Layout/Separator';
import { Table } from '@gw2treasures/ui/components/Table/Table';

export default function LoadingReviewMysticForge() {
  return (
    <HeroLayout hero={<Headline id="queue">Review Mystic Forge</Headline>} color="#3f51b5">
      <p>Review requested by <Skeleton width={100}/> on <Skeleton width={120}/></p>

      <Headline id="item">Recipe</Headline>
      <Table>
        <thead>
          <tr>
            <Table.HeaderCell>Property</Table.HeaderCell>
            <Table.HeaderCell>New</Table.HeaderCell>
          </tr>
        </thead>
        <tbody>
          <tr><th>Output</th><td><SkeletonLink/></td></tr>
          {[1, 2, 3, 4].map((index) => (
            <tr key={index}><th>Ingredient {index}</th><td><SkeletonLink/></td></tr>
          ))}
        </tbody>
      </Table>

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
