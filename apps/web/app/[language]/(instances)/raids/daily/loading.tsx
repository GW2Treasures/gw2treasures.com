import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function RaidDailyLoading() {
  return (
    <>
      <Description>
        <Trans id="raids.daily.description"/>
      </Description>

      <p><Skeleton width="100%" height={36}/></p>

      <SkeletonTable rows={14} columns={[
        <Trans key="date" id="fractals.date"/>,
        <Trans key="bosses" id="raids.daily.bosses"/>,
      ]}/>
    </>
  );
}
