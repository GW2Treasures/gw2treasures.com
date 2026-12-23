import { Gw2MeClient } from '@gw2me/client';
import 'server-only';
import { env } from './env';
import type { Gw2MeConfig } from '@/components/gw2me/use-gw2me';

/** Returns the gw2.me client id (`GW2ME_CLIENT_ID`), or `undefined` if gw2.me login is not configured */
export function getGw2MeClientId() {
  return env('GW2ME_CLIENT_ID', { optional: true });
}

/** Returns the gw2.me base url (`GW2ME_URL`), or `undefined` to use the default */
export function getGw2MeUrl() {
  return env('GW2ME_URL', { optional: true });
}

/** Returns the public gw2.me config for client components, or `undefined` if gw2.me login is not configured */
export async function getGw2MeConfig(): Promise<Gw2MeConfig | undefined> {
  const [clientId, baseUrl] = await Promise.all([getGw2MeClientId(), getGw2MeUrl()]);

  return clientId ? { clientId, baseUrl } : undefined;
}

/**
 * Returns a gw2.me client authenticated with the client id and secret.
 * Throws if gw2.me login is not configured.
 */
export async function getGw2MeClient() {
  const [client_id, client_secret, url] = await Promise.all([
    env('GW2ME_CLIENT_ID'),
    env('GW2ME_CLIENT_SECRET'),
    getGw2MeUrl(),
  ]);

  return new Gw2MeClient({ client_id, client_secret }, { url });
}
