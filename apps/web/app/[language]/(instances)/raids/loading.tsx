import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { ItemList } from '@/components/ItemList/ItemList';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { FlexRow } from '@gw2treasures/ui/components/Layout/FlexRow';
import styles from './page.module.css';

export default function RaidsLoading() {
  const reset = <span className={styles.reset} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><Trans id="reset"/> <Skeleton width={64}/></span>;

  return (
    <>
      <Description>
        <Trans id="raids.description"/>
      </Description>

      <Headline id="daily" actions={<FlexRow>{reset}<LinkButton href="/raids/daily" icon="calendar"><Trans id="raids.daily.schedule"/></LinkButton></FlexRow>}>
        <Trans id="raids.daily"/>
      </Headline>
      <SkeletonTable rows={4} columns={[
        { title: <Trans id="raids.name"/>, cell: <Skeleton/> },
        { title: <Trans id="raids.coffer"/>, cell: <SkeletonLink/> },
      ]}/>

      <Headline id="weekly" actions={<FlexRow wrap>{reset}<Skeleton width={232} height={36}/></FlexRow>}>
        <Trans id="raids.weekly"/>
      </Headline>
      <SkeletonTable rows={10} columns={[
        { title: '#', cell: <Skeleton width={24}/>, small: true },
        { title: <Trans id="raids.name"/>, cell: <Skeleton/> },
        { title: <Trans id="raids.effect"/> },
        { title: <Trans id="raids.type"/>, cell: <Skeleton width={64}/> },
        { title: <Trans id="raids.difficulty"/>, cell: <Skeleton width={64}/> },
        { title: <Trans id="raids.achievements"/>, cell: <SkeletonLink/> },
        { title: <Trans id="fractals.daily"/>, cell: <Skeleton width={80}/> },
      ]}/>

      <Headline id="achievements"><Trans id="navigation.achievements"/></Headline>
      <ItemList>
        {[...Array(6).keys()].map((index) => <li key={index}><SkeletonLink/></li>)}
      </ItemList>
    </>
  );
}
