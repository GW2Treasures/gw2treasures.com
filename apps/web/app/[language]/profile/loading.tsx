import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function ProfileLoading() {
  return (
    <HeroLayout hero={<Headline id="profile"><Skeleton width={200}/></Headline>} toc>
      <Headline id="accounts">Accounts</Headline>
      <Skeleton/>

      <Headline id="sessions">Sessions</Headline>
      <SkeletonTable columns={['Session', 'Started', 'Last Active']}/>
    </HeroLayout>
  );
}
