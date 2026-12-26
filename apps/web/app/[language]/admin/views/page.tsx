import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { PageLayout } from '@/components/Layout/PageLayout';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import { cache } from 'react';
import { database } from '@/lib/database';
import { ensureUserIsAdmin } from '../admin';
import { Chart } from '@/components/Chart/Chart';
import { Switch } from '@gw2treasures/ui/components/Form/Switch';
import { createMetadata } from '@/lib/metadata';
import { now } from '@/lib/now';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

type Interval = 'hour' | 'day';
type Days = '7' | '30';

const getViews = cache(async function getViews(interval: Interval, days: Days) {
  const db = await database();
  const daysAgo = await now();
  daysAgo.setDate(daysAgo.getDate() - Number(days));

  const intervalSize = interval === 'hour' ? '1 hour' : '1 day';

  const [views, mostViewed] = await Promise.all([
    // db.pageView_daily.groupBy({
    //   by: 'bucket',
    //   _sum: { count: true },
    //   where: { bucket: { gte: sevenDaysAgo }},
    //   orderBy: { bucket: 'desc' },
    // }),
    db.$queryRaw<{ time: Date, value: number }[]>`
      SELECT
        time_bucket_gapfill(${intervalSize}::INTERVAL, time) AS "time",
        COUNT(*)::int AS "value"
      FROM "PageView"
      WHERE time >= ${daysAgo} AND time <= NOW()
      GROUP BY 1
      ORDER BY 1`,
    db.pageView_daily.groupBy({
      by: ['page', 'pageId'],
      _sum: { count: true },
      where: { bucket: { gte: daysAgo }},
      orderBy: { _sum: { count: 'desc' }},
      take: 25,
    }),
  ]);

  return { views, mostViewed };
});

export default async function AdminUserPage({ searchParams }: PageProps<'/[language]/admin/views'>) {
  await ensureUserIsAdmin();
  const { interval: intervalParam, days: daysParam } = await searchParams;

  const interval = (['hour', 'day']).includes(intervalParam as string) ? intervalParam as 'hour' | 'day' : 'hour';
  const days = (['7', '30']).includes(daysParam as string) ? daysParam as '7' | '30' : '7';

  const { views, mostViewed } = await getViews(interval, days);

  return (
    <PageLayout>
      <Headline id="reviews" actions={[
        <Switch key="days">
          <Switch.Control type="link" replace href={`?interval=${interval}&days=7`} active={days === '7'}>1 Week</Switch.Control>
          <Switch.Control type="link" replace href={`?interval=${interval}&days=30`} active={days === '30'}>1 Month</Switch.Control>
        </Switch>,
        <Switch key="interval">
          <Switch.Control type="link" replace href={`?interval=hour&days=${days}`} active={interval === 'hour'}>hourly</Switch.Control>
          <Switch.Control type="link" replace href={`?interval=day&days=${days}`} active={interval === 'day'}>daily</Switch.Control>
        </Switch>
      ]}
      >
        Page Views (last {days} days)
      </Headline>
      <Chart lines={[['Page Views', views]]}/>

      <Headline id="most-viewed">Most Viewed</Headline>

      <Table>
        <thead>
          <tr>
            <th>Page</th>
            <th>ID</th>
            <th>Views</th>
          </tr>
        </thead>
        <tbody>
          {mostViewed.map((view) => (
            <tr key={`${view.page}-${view.pageId}`}>
              <td>{view.page}</td>
              <td>{view.pageId}</td>
              <td>{view._sum.count}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </PageLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Page Views'
});
