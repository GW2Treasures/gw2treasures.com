import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function GlidersLoading() {
  return (
    <>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="gliders.description"/>
      </Description>
      <SkeletonTable rows={10} columns={[
        { title: <Trans id="itemTable.column.name"/>, cell: <SkeletonLink/> },
        { title: <Trans id="navigation.items"/>, cell: <SkeletonLink/> },
      ]}/>
    </>
  );
}
