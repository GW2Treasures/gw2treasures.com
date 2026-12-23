'use client';

import { Gw2MeClient, type FedCMRequestOptions } from '@gw2me/client';
import { prepareAuthRequest } from '@/app/[language]/login/login.action';
import { useCallback, useMemo } from 'react';

export interface Gw2MeConfig {
  /** gw2.me client id */
  clientId: string,
  /** gw2.me base url, or `undefined` to use the default */
  baseUrl: string | undefined,
}

export interface FedCMTriggerOptions extends Omit<FedCMRequestOptions, 'state' | 'code_challenge' | 'code_challenge_method'> {
  returnTo?: string,
}

/** Returns a gw2.me client for `config` and a function to trigger a FedCM login. */
export function useGw2Me({ clientId, baseUrl }: Gw2MeConfig) {
  const gw2me = useMemo(
    () => new Gw2MeClient({ client_id: clientId }, { url: baseUrl }),
    [baseUrl, clientId]
  );

  const triggerFedCM = useCallback(async ({ returnTo, ...requestOptions }: FedCMTriggerOptions) => {
    // check if FedCM is supported
    if(!gw2me.fedCM.isSupported()) {
      return;
    }

    try {
      // generate state and PKCE on server
      const auth = await prepareAuthRequest(returnTo);

      // trigger actual FedCM request
      const credential = await gw2me.fedCM.request({
        ...requestOptions,
        ...auth.pkce,
      });

      // check if we get a token back
      if(credential) {
        // generate callback url
        const params = new URLSearchParams();
        params.set('iss', baseUrl ?? 'https://gw2.me');
        params.set('state', auth.state);
        params.set('code', credential.token);

        // redirect to callback url
        location.href = `/auth/callback?${params}`;
      }
    } catch {
      // ignore errors (this just falls back to the regular login flow)
    }
  }, [baseUrl, gw2me.fedCM]);

  return { gw2me, triggerFedCM };
}
