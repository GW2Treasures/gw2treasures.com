import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';

export default function FractalsLoading() {
  return (
    <>
      <Description>
        <Trans id="fractals.description"/>
      </Description>

      <p><Skeleton width="100%" height={48}/></p>

      <SkeletonTable rows={6} columns={[
        <Trans key="tier" id="fractals.tier"/>,
        <Trans key="level" id="fractals.level"/>,
        <Trans key="fractal" id="fractal"/>,
        <Trans key="daily" id="fractals.daily"/>,
        <Trans key="instabilities" id="fractals.instabilities"/>,
        <Trans key="agony" id="fractals.agony"/>,
      ]}/>
    </>
  );
}
