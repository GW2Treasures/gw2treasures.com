import { Trans } from '@/components/I18n/Trans';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';

export default function IncursiveInvestigationLoading() {
  return (
    <HeroLayout color="#663399" hero={<Headline id="incursive-investigation"><Trans id="incursive-investigation"/></Headline>}>
      <p><Trans id="incursive-investigation.description"/></p>

      <Headline id="dust"><span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Skeleton width={32} height={32}/><Skeleton width={160}/></span></Headline>
      <p><Trans id="incursive-investigation.dust.description"/></p>

      <Headline id="timer"><Trans id="incursive-investigation.timer"/></Headline>
      <p><Trans id="incursive-investigation.timer.description"/></p>
      <SkeletonTable
        rows={9}
        columns={[
          { title: <Trans id="incursive-investigation.event"/>, cell: <FlexRow><Skeleton width={16} height={16}/><Skeleton width={160}/></FlexRow> },
          { title: <Trans id="incursive-investigation.waypoint"/>, cell: <div style={{ display: 'flex', alignItems: 'center', gap: 8, height: 36, paddingInline: 16 }}><Skeleton width={16} height={16}/><Skeleton width={160}/></div> },
          { title: <Trans id="incursive-investigation.timer"/>, align: 'right', cell: <Skeleton width={64}/> },
        ]}/>

      <Headline id="achievements"><Trans id="navigation.achievements"/></Headline>
      <p><Trans id="incursive-investigation.achievements.description"/></p>
    </HeroLayout>
  );
}
