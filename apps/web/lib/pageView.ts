import 'server-only';
import { cache } from 'react';
import { headers } from 'next/headers';
import { database } from './database';
import { now } from './now';

interface PageView {
  page: string,
  pageId?: number,
  asn: number | null,
  time: Date,
}

/**
 * Record a page view. Use the `<PageView>` component instead of calling this directly,
 * so reading the request headers doesn't make the whole page dynamic.
 */
export const pageView = cache(async function pageView(page: string, pageId?: number) {
  // TODO(cache-components): add `await navigation()` (from `next/cache`) here,
  //   so page views are never rendered as part of an App Shell / per-link prefetch with `partialPrefetching`
  const header = await headers();

  // don't log page views for bots and prefetch requests
  // (the `Next-Router-*` headers are stripped before the proxy runs, so they have to be checked here)
  if(header.get('x-gw2t-is-bot') === '1' || header.has('Next-Router-Prefetch') || header.has('Next-Router-Segment-Prefetch')) {
    return;
  }

  // get AS number (header set by cloudflare in prod)
  const asn = parseInt(header.get('x-asn')!) || null;

  recordPageView({ page, pageId, asn, time: await now() });
});


// page views are collected in memory and written to the database in batches

const BATCH_SIZE = 100;
const FLUSH_INTERVAL = 10_000;

// keep state on `globalThis` so HMR doesn't create multiple buffers and intervals
const globalForPageViews = globalThis as unknown as {
  pageViewBuffer?: PageView[],
  pageViewInterval?: NodeJS.Timeout,
};

const buffer = globalForPageViews.pageViewBuffer ??= [];

if(!globalForPageViews.pageViewInterval) {
  globalForPageViews.pageViewInterval = setInterval(flushPageViews, FLUSH_INTERVAL);
  globalForPageViews.pageViewInterval.unref();

  // try to write remaining page views on shutdown
  process.once('SIGTERM', flushPageViews);
}

function recordPageView(view: PageView) {
  buffer.push(view);

  if(buffer.length >= BATCH_SIZE) {
    flushPageViews();
  }
}

function flushPageViews() {
  if(buffer.length === 0) {
    return;
  }

  const data = buffer.splice(0);

  database()
    // skip duplicates, as (time, page, pageId) is unique
    .then((db) => db.pageView.createMany({ data, skipDuplicates: true }))
    // page views are not critical, so just log errors
    .catch(console.error);
}
