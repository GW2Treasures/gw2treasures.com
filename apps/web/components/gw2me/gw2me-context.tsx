'use client';

import { Gw2MeClient } from '@gw2me/client';
import { createContext, use, useMemo, type FC, type ReactNode } from 'react';
import { FedCMProvider } from './fedcm-context';

const Gw2MeContext = createContext<Gw2MeClient | undefined>(undefined);

export interface Gw2MeProviderProps {
  /** gw2.me client id, or `undefined` if gw2.me login is not configured */
  clientId: string | undefined,
  baseUrl?: string,

  children: ReactNode,
}

export const Gw2MeProvider: FC<Gw2MeProviderProps> = ({ clientId, baseUrl, children }) => {
  const gw2me = useMemo(
    () => clientId ? new Gw2MeClient({ client_id: clientId }, { url: baseUrl }) : undefined,
    [baseUrl, clientId]
  );

  // without a client FedCM is not available
  if(!gw2me) {
    return children;
  }

  return (
    <Gw2MeContext value={gw2me}>
      <FedCMProvider gw2me={gw2me} baseUrl={baseUrl}>
        {children}
      </FedCMProvider>
    </Gw2MeContext>
  );
};

/** Returns the gw2.me client, or `undefined` if gw2.me login is not configured */
export function useGw2MeClient() {
  return use(Gw2MeContext);
}
