import { Gw2MeClient } from '@gw2me/client';
import 'server-only';
import { env } from './env';

/** Returns the gw2.me client id (`GW2ME_CLIENT_ID`) */
export function getGw2MeClientId() {
  return env('GW2ME_CLIENT_ID');
}

/** Returns the gw2.me base url (`GW2ME_URL`), or `undefined` to use the default */
export function getGw2MeUrl() {
  return env('GW2ME_URL', { optional: true });
}

/** Returns a gw2.me client authenticated with the client id and secret */
export async function getGw2MeClient() {
  const [client_id, client_secret, url] = await Promise.all([
    getGw2MeClientId(),
    env('GW2ME_CLIENT_SECRET'),
    getGw2MeUrl(),
  ]);

  return new Gw2MeClient({ client_id, client_secret }, { url });
}
