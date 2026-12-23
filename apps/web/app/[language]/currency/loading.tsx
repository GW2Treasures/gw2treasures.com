import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function CurrencyLoading() {
  return (
    <HeroLayout hero={<Headline id="currencies"><Trans id="currencies"/></Headline>}>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="currencies.description"/>
      </Description>
      <SkeletonTable rows={10} columns={[
        { title: <Trans id="currency"/>, cell: <SkeletonLink/> },
        { title: <Trans id="currency.category"/>, cell: <Skeleton width={120}/> },
      ]}/>
    </HeroLayout>
  );
}
