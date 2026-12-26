import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { SkeletonLink } from '@/components/Link/SkeletonLink';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';

export default function MinisLoading() {
  return (
    <>
      <Headline id="recent" actions={<ColumnSelectLoading/>}>Recently added</Headline>
      <SkeletonTable rows={10} columns={[
        { title: 'Mini', cell: <SkeletonLink/> },
        { title: '', small: true },
      ]}/>
    </>
  );
}
