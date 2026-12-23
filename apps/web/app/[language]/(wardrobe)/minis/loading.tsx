import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ColumnSelectLoading } from '@/components/Table/ColumnSelect';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';

export default function MinisLoading() {
  return (
    <>
      <Headline id="recent" actions={<ColumnSelectLoading/>}>Recently added</Headline>
      <SkeletonTable icons rows={10} columns={['Mini']}/>
    </>
  );
}
