import { Trans } from '@/components/I18n/Trans';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function IncursiveInvestigationLoading() {
  return (
    <HeroLayout color="#663399" hero={<Headline id="incursive-investigation"><Trans id="incursive-investigation"/></Headline>}>
      <p><Trans id="incursive-investigation.description"/></p>

      <Headline id="dust"><Skeleton/></Headline>
      <p><Trans id="incursive-investigation.dust.description"/></p>

      <Headline id="timer"><Trans id="incursive-investigation.timer"/></Headline>
      <p><Trans id="incursive-investigation.timer.description"/></p>
      <SkeletonTable icons rows={9} columns={[
        <Trans key="event" id="incursive-investigation.event"/>,
        <Trans key="waypoint" id="incursive-investigation.waypoint"/>,
        <Trans key="timer" id="incursive-investigation.timer"/>,
      ]}/>
    </HeroLayout>
  );
}
