import { DiffLayout, DiffLayoutHeader, DiffLayoutRow } from '@/components/Layout/DiffLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';

export default function LoadingSkillDiff() {
  return (
    <DiffLayout>
      <DiffLayoutHeader
        icons={[<Skeleton key="a" width={48} height={48}/>, <Skeleton key="b" width={48} height={48}/>]}
        title={[<Skeleton key="a"/>, <Skeleton key="b"/>]}
        subtitle={[<Skeleton key="a"/>, <Skeleton key="b"/>]}/>
      <DiffLayoutRow left={<Skeleton/>} right={<Skeleton/>}/>
    </DiffLayout>
  );
}
