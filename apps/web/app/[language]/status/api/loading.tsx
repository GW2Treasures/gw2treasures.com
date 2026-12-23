import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { SkeletonTable } from '@/components/Skeleton/SkeletonTable';
import { ReloadCheckbox } from '@/components/Reload/ReloadCheckbox';
import { Tip } from '@gw2treasures/ui/components/Tip/Tip';
import { Suspense } from 'react';
import { PeriodSelect } from './period-select';
import styles from './page.module.css';

export default function StatusApiLoading() {
  return (
    <PageLayout>
      <Headline id="api-status" actions={[
        <Tip tip="Refresh every minute" key="reload" preferredPlacement="bottom"><ReloadCheckbox intervalMs={1000 * 60}/></Tip>,
        // the period is read from the search params, which are not known in the static shell
        <Suspense key="period" fallback={<Skeleton width={124} height={36}/>}><PeriodSelect/></Suspense>
      ]}
      >
        Guild Wars 2 API Status
      </Headline>
      <p><Skeleton width={400}/></p>

      <Headline id="status-codes">Status Codes</Headline>
      <div className={styles.statusCodeGrid}>
        <div className={styles.statusCode}>200</div>
        <div className={styles.statusCodeGraph}><Skeleton width="100%"/></div>
      </div>

      <Headline id="endpoints">Endpoints</Headline>
      <SkeletonTable rows={10} columns={[
        { title: 'Endpoint', cell: <Skeleton/> },
        { title: 'Avg. Response Time', cell: <Skeleton width={200}/>, align: 'right' },
        { title: 'Requests', cell: <Skeleton width={160}/>, align: 'right' },
        { title: 'Errors', cell: <Skeleton width={64}/> },
      ]}/>
    </PageLayout>
  );
}
