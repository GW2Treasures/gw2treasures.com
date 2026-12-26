import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function RaidsLoading() {
  return (
    <>
      <Description>
        <Trans id="raids.description"/>
      </Description>

      <Headline id="daily"><Trans id="raids.daily"/></Headline>
      <SkeletonTable icons rows={4} columns={[
        <Trans key="name" id="raids.name"/>,
        <Trans key="coffer" id="raids.coffer"/>,
      ]}/>

      <Headline id="weekly"><Trans id="raids.weekly"/></Headline>
      <SkeletonTable icons rows={10} columns={[
        <Trans key="name" id="raids.name"/>,
        <Trans key="effect" id="raids.effect"/>,
        <Trans key="type" id="raids.type"/>,
        <Trans key="difficulty" id="raids.difficulty"/>,
        <Trans key="achievements" id="raids.achievements"/>,
      ]}/>
    </>
  );
}
