import 'server-only';
import { io } from 'next/cache';
import { cache } from 'react';

/** The current time, memoized per request (React `cache`), so all server components rendering the same request use the same time. */
const getRequestTime = cache(async () => {
  await io();
  return Date.now();
});

/**
 * Get the current time. Use this instead of `new Date()` in server code.
 *
 * - With cache components this is not prerendered (`io()`). Inside `'use cache'` the time is captured when the cache entry is created.
 * - All calls while rendering the same request return the same time.
 * - Returns a new `Date` instance on every call, so it can be modified safely.
 */
export async function now(): Promise<Date> {
  return new Date(await getRequestTime());
}
