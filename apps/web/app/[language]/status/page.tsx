import { FormatNumber } from '@/components/Format/FormatNumber';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { database } from '@/lib/database';
import Link from 'next/link';
import styles from './page.module.css';
import { createMetadata } from '@/lib/metadata';
import { now } from '@/lib/now';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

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

export default async function StatusPage() {
  const [queuedJobs, apiTotal, apiErrors, apiSlow, [dbTotal]] = await getStatus();

  const apiErrorsPercentage = apiErrors / apiTotal;
  const apiSlowPercentage = apiSlow / apiTotal;

  const apiErrorThreshold = 0.1;
  const apiSlowThreshold = 0.1;

  return (
    <HeroLayout hero={<Headline id="status">Status</Headline>} color="#2c8566">
      <Link href="/status/jobs" className={styles.statusRow}>
        <span className={queuedJobs > 25 ? styles.running : styles.success}/>
        <span className={styles.statusTitle}>Job Queue</span>
        <span className={styles.statusDescription}>{queuedJobs} queued jobs</span>
      </Link>
      <Link href="/status/api" className={styles.statusRow}>
        <span className={apiErrorsPercentage > apiErrorThreshold ? styles.error : (apiSlowPercentage > apiSlowThreshold ? styles.running : styles.success)}/>
        <span className={styles.statusTitle}>Guild Wars 2 API</span>
        <span className={styles.statusDescription}>
          {apiErrorsPercentage > apiErrorThreshold
            ? <><FormatNumber value={apiErrors}/> errors in the last 30 minutes</>
            : (apiSlowPercentage > apiSlowThreshold
                ? <><FormatNumber value={apiSlow}/> slow requests in the last 30 minutes</>
                : <><FormatNumber value={apiTotal}/> requests in the last 30 minutes</>)}
        </span>
      </Link>
      <Link href="/status/database" className={styles.statusRow}>
        <span className={styles.success}/>
        <span className={styles.statusTitle}>Database</span>
        <span className={styles.statusDescription}>{dbTotal.size}</span>
      </Link>
    </HeroLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Status'
});
