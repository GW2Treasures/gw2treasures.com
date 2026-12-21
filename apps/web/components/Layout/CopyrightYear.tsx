import type { FC } from 'react';

/** Renders the current year. */
export const CopyrightYear: FC = () => {
  // TODO(cache-components): add `'use cache'` + `cacheLife('hours')`, because `new Date()` is not allowed while prerendering
  return new Date().getFullYear();
};
