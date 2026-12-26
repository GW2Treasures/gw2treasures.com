import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function GlidersLoading() {
  return (
    <>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="gliders.description"/>
      </Description>
      <SkeletonTable icons rows={10} columns={[
        <Trans key="name" id="itemTable.column.name"/>,
        <Trans key="items" id="navigation.items"/>,
      ]}/>
    </>
  );
}
