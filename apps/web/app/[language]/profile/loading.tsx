import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Button } from '@gw2treasures/ui/components/Form/Button';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';

export default function ProfileLoading() {
  return (
    <HeroLayout hero={<Headline id="profile"><Skeleton width={200}/></Headline>} toc>
      <p>
        You can change your username on your <ExternalLink href="https://gw2.me/profile">gw2.me Profile</ExternalLink>.
      </p>

      <Headline id="accounts">Accounts</Headline>
      <Skeleton/>

      <Headline id="sessions" actions={<Button icon="delete" disabled>Revoke all</Button>}>Sessions</Headline>
      <SkeletonTable columns={[
        { title: 'Session', cell: <Skeleton/> },
        { title: 'Started', cell: <Skeleton width={100}/> },
        { title: 'Last Active', cell: <Skeleton width={100}/> },
      ]}/>
    </HeroLayout>
  );
}
