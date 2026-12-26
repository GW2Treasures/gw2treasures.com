import 'server-only';

import type { Language } from '@gw2treasures/database';
import type { ReactNode } from 'react';
import { getBaseUrl } from '@/lib/url';

export interface WithBaseUrlProps {
  /** Optional language or `api` subdomain */
  subdomain?: Language | 'api',
  children: (baseUrl: URL) => ReactNode,
}

/**
 * Renders `children` with the base url (`GW2T_URL`).
 *
 * The base url is only available at runtime, so wrap this in `<Suspense>` to keep the rest of the page in the static shell.
 */
export async function WithBaseUrl({ subdomain, children }: WithBaseUrlProps) {
  return children(await getBaseUrl(subdomain));
}
