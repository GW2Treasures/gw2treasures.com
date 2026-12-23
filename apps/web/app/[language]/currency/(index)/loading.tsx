import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function CurrencyLoading() {
  return (
    <HeroLayout hero={<Headline id="currencies"><Trans id="currencies"/></Headline>}>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="currencies.description"/>
      </Description>
      <SkeletonTable icons rows={10} columns={[
        <Trans key="currency" id="currency"/>,
        <Trans key="category" id="currency.category"/>,
      ]}/>
    </HeroLayout>
  );
}
