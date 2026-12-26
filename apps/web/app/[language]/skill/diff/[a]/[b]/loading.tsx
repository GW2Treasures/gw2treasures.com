import { DiffLayout, DiffLayoutHeader, DiffLayoutRow } from '@/components/Layout/DiffLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';

export default function LoadingSkillDiff() {
  const fact = <div><Skeleton width={16} height={16}/> <Skeleton width={200}/></div>;

  return (
    <DiffLayout>
      <DiffLayoutHeader
        icons={[<Skeleton key="a" width={48} height={48}/>, <Skeleton key="b" width={48} height={48}/>]}
        title={[<Skeleton key="a"/>, <Skeleton key="b"/>]}
        subtitle={[<Skeleton key="a" width={320}/>, <Skeleton key="b" width={320}/>]}/>
      <DiffLayoutRow left={<p><Skeleton width="80%"/></p>} right={<p><Skeleton width="80%"/></p>}/>
      {[...Array(4).keys()].map((index) => <DiffLayoutRow key={index} left={fact} right={fact}/>)}
      <DiffLayoutRow left={<Skeleton width="100%" height={400}/>} right={<Skeleton width="100%" height={400}/>}/>
    </DiffLayout>
  );
}
