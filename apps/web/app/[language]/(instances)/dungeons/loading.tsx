import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function DungeonsLoading() {
  return (
    <>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="dungeons.description"/>
      </Description>

      <p>
        Additional rewards can be earned by completing the repeatable <SkeletonLink icon={24}/> achievement.
      </p>

      <SkeletonTable rows={10} columns={[
        <Trans key="dungeon" id="dungeon"/>,
        <Trans key="path" id="dungeons.path"/>,
        <Trans key="level" id="dungeons.level"/>,
        <Trans key="coins" id="dungeons.rewards.coins"/>,
        <Trans key="tokens" id="dungeons.rewards.tokens"/>,
      ]}/>
    </>
  );
}
