import 'server-only';
import { PHASE_PRODUCTION_BUILD } from 'next/constants';
import { connection } from 'next/server';

/**
 * Read a required environment variable. Throws if it is not set.
 *
 * During the build this awaits `connection()`, which stops prerendering and marks the page as dynamic.
 */
export async function env(name: string, options?: { optional?: false }): Promise<string>;
/**
 * Read an optional environment variable. Returns `undefined` if it is not set.
 *
 * During the build this awaits `connection()`, which stops prerendering and marks the page as dynamic.
 */
export async function env(name: string, options: { optional: true }): Promise<string | undefined>;
export async function env(name: string, options: { optional?: boolean } = {}): Promise<string | undefined> {
  // env variables are only available at runtime, so stop prerendering during the build.
  // At runtime `connection()` is not needed (and would throw inside `'use cache'` and `after()`).
  if(process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) {
    await connection();
  }

  const value = process.env[name];

  const optional = options.optional ?? false;
  if(!value && !optional) {
    throw new Error(`Environment variable ${name} not set`);
  }

  return value as string;
}
