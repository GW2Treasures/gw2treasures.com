import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function DungeonsLoading() {
  return (
    <>
      <Description actions={[
        <span key="reset" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>Reset: <Skeleton width={64}/></span>,
        <ColumnSelectLoading key="columns"/>
      ]}
      >
        <Trans id="dungeons.description"/>
      </Description>

      <p>
        Additional rewards can be earned by completing the repeatable <Skeleton width={24} height={24}/> <Skeleton width={160}/> achievement.
      </p>

      <SkeletonTable rows={10} columns={[
        { title: <Trans id="dungeon"/>, cell: <SkeletonLink icon={24}/> },
        { title: <Trans id="dungeons.path"/>, cell: <Skeleton width={120}/> },
        { title: <Trans id="dungeons.level"/>, cell: <Skeleton width={24}/>, align: 'right' },
        { title: <Trans id="dungeons.rewards.coins"/>, cell: <Skeleton width={80}/>, align: 'right' },
        { title: <Trans id="dungeons.rewards.tokens"/>, cell: <Skeleton width={48}/>, align: 'right' },
      ]}/>
    </>
  );
}
