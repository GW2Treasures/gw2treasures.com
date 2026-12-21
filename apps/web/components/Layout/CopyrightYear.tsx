import type { FC } from 'react';

/** Renders the current year. */
export const CopyrightYear: FC = () => {
  return new Date().getFullYear();
};
