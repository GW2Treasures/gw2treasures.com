import { cacheLife } from 'next/cache';
import type { FC } from 'react';

/** Renders the current year. Cached, so it can be part of the static shell. */
// eslint-disable-next-line require-await -- `'use cache'` requires an async function
export const CopyrightYear: FC = async () => {
  'use cache';
  cacheLife('hours');

  return new Date().getFullYear();
};
