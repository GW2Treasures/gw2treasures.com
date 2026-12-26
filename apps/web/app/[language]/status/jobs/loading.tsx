import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ReloadCheckbox } from '@/components/Reload/ReloadCheckbox';
import styles from '../page.module.css';

export default function StatusJobsLoading() {
  const status = <span style={{ display: 'inline-flex', alignItems: 'center', verticalAlign: 'middle' }}><span className={styles.loading}/><Skeleton width={64}/></span>;
  const time = <Skeleton width={64}/>;

  return (
    <PageLayout>
      <Headline id="jobs" actions={<ReloadCheckbox intervalMs={1000}/>}>Active Jobs</Headline>
      <SkeletonTable rows={3} columns={[
        { title: 'Status', cell: status, small: true },
        { title: 'Job', cell: <Skeleton/> },
        { title: 'Runtime', cell: time, small: true, align: 'right' },
        { title: 'Scheduled', cell: time, small: true, align: 'right' },
      ]}/>

      <Headline id="finished">Finished Jobs</Headline>
      <SkeletonTable rows={10} columns={[
        { title: 'Status', cell: status, small: true },
        { title: 'Job', cell: <Skeleton/>, small: true },
        { title: 'Output', cell: <Skeleton width={240}/> },
        { title: 'Runtime', cell: time, small: true, align: 'right' },
        { title: 'Finished', cell: time, small: true, align: 'right' },
      ]}/>
    </PageLayout>
  );
}
