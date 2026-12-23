import { FormatNumber } from '@/components/Format/FormatNumber';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { database } from '@/lib/database';
import Link from 'next/link';
import styles from './page.module.css';
import { createMetadata } from '@/lib/metadata';
import { now } from '@/lib/now';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { Suspense, type ReactNode } from 'react';

async function getStatus() {
  const db = await database();
  const currentTime = await now();
  const last30Minutes = new Date(currentTime);
  last30Minutes.setMinutes(last30Minutes.getMinutes() - 30);

  return Promise.all([
    db.job.count({ where: { state: 'Queued', scheduledAt: { lt: currentTime }}}),
    db.apiRequest.count({ where: { createdAt: { gt: last30Minutes }}}),
    db.apiRequest.count({ where: { createdAt: { gt: last30Minutes }, status: { notIn: [200, 206] }}}),
    db.apiRequest.count({ where: { createdAt: { gt: last30Minutes }, responseTimeMs: { gt: 5000 }}}),
    db.$queryRaw<[{ size: string }]>`SELECT pg_size_pretty(pg_database_size(current_database())) as size;`,
  ]);
}

export default function StatusPage() {
  return (
    <HeroLayout hero={<Headline id="status">Status</Headline>} color="#2c8566">
      <Suspense fallback={<StatusRows/>}>
        <LoadedStatusRows/>
      </Suspense>
    </HeroLayout>
  );
}

async function LoadedStatusRows() {
  const status = await getStatus();

  return <StatusRows status={status}/>;
}

const apiErrorThreshold = 0.1;
const apiSlowThreshold = 0.1;

function StatusRows({ status }: { status?: Awaited<ReturnType<typeof getStatus>> }) {
  if(!status) {
    return (
      <>
        <StatusRow href="/status/jobs" title="Job Queue"/>
        <StatusRow href="/status/api" title="Guild Wars 2 API"/>
        <StatusRow href="/status/database" title="Database"/>
      </>
    );
  }

  const [queuedJobs, apiTotal, apiErrors, apiSlow, [dbTotal]] = status;

  const apiErrorsPercentage = apiErrors / apiTotal;
  const apiSlowPercentage = apiSlow / apiTotal;

  return (
    <>
      <StatusRow href="/status/jobs" title="Job Queue" state={queuedJobs > 25 ? styles.running : styles.success}>
        {queuedJobs} queued jobs
      </StatusRow>
      <StatusRow href="/status/api" title="Guild Wars 2 API" state={apiErrorsPercentage > apiErrorThreshold ? styles.error : (apiSlowPercentage > apiSlowThreshold ? styles.running : styles.success)}>
        {apiErrorsPercentage > apiErrorThreshold
          ? <><FormatNumber value={apiErrors}/> errors in the last 30 minutes</>
          : (apiSlowPercentage > apiSlowThreshold
              ? <><FormatNumber value={apiSlow}/> slow requests in the last 30 minutes</>
              : <><FormatNumber value={apiTotal}/> requests in the last 30 minutes</>)}
      </StatusRow>
      <StatusRow href="/status/database" title="Database" state={styles.success}>
        {dbTotal.size}
      </StatusRow>
    </>
  );
}

interface StatusRowProps {
  href: string,
  title: ReactNode,
  /** class of the status indicator, `undefined` while loading */
  state?: string,
  children?: ReactNode,
}

function StatusRow({ href, title, state, children }: StatusRowProps) {
  return (
    <Link href={href} className={styles.statusRow}>
      <span className={state ?? styles.loading}/>
      <span className={styles.statusTitle}>{title}</span>
      <span className={styles.statusDescription}>{state ? children : <Skeleton/>}</span>
    </Link>
  );
}

export const generateMetadata = createMetadata({
  title: 'Status'
});
