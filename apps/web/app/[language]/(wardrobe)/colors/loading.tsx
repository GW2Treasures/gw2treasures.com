import { Trans } from '@/components/I18n/Trans';
import { Description } from '@/components/Layout/Description';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function ColorsLoading() {
  const color = <Skeleton width={64} height={32}/>;

  return (
    <>
      <Description actions={<ColumnSelectLoading/>}>
        <Trans id="colors.description"/>
      </Description>
      <SkeletonTable rows={10} columns={[
        { title: <Trans id="itemTable.column.name"/>, cell: <Skeleton/> },
        { title: <Trans id="navigation.items"/>, cell: <SkeletonLink/> },
        { title: <Trans id="colors.cloth"/>, cell: color, small: true },
        { title: <Trans id="colors.leather"/>, cell: color, small: true },
        { title: <Trans id="colors.metal"/>, cell: color, small: true },
      ]}/>
    </>
  );
}
