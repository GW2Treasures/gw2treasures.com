import 'server-only';
import type { FC } from 'react';
import { getGw2MeConfig } from '@/lib/gw2me';
import { SilentFedCM } from './silent-fedcm.client';

/**
 * Attempts a silent FedCM login if gw2.me login is configured.
 * This reads runtime env variables, so render it inside `<Suspense>` to keep it out of the static shell.
 */
export const SilentFedCMLoader: FC = async () => {
  const gw2me = await getGw2MeConfig();

  return gw2me ? <SilentFedCM gw2me={gw2me}/> : null;
};
