import 'server-only';
import { connection } from 'next/server';

/**
 * Wrap a cached function (`unstable_cache`, later `'use cache'`) that needs the runtime (db, env variables) to fill its cache.
 *
 * The wrapper waits for `connection()` before calling the cached function, in every environment:
 * - build: prerendering stops here, so the cached function never runs without the db/env being available
 * - dev: the caller is marked as dynamic just like during the build, so missing `<Suspense>` boundaries are reported
 * - runtime: the caller stays dynamic, so the result is never baked into a prerendered page
 *
 * Inside the cached function `database()` and `env()` don't call `connection()` (which would throw there),
 * because they only do that during the build, and the build never reaches it.
 *
 * Only call the returned function where `connection()` is allowed (not in the proxy, `after()` or another cache scope).
 */
export function runtimeCached<Args extends unknown[], Result>(cached: (...args: Args) => Promise<Result>) {
  return async function runtimeCachedFn(...args: Args): Promise<Result> {
    await connection();
    return cached(...args);
  };
}
