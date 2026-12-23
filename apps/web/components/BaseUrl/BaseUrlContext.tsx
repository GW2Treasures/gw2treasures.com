'use client';

import type { Language } from '@gw2treasures/database';
import { createContext, use, type FC, type ReactNode } from 'react';
import { localizedUrl } from '@/lib/localizedUrl';

const BaseUrlContext = createContext<string | Promise<string> | undefined>(undefined);

export interface BaseUrlProviderProps {
  baseUrl: string | Promise<string>,
  children: ReactNode,
}

/** Provides the base url to client components, so they don't have to read env variables */
export const BaseUrlProvider: FC<BaseUrlProviderProps> = ({ baseUrl, children }) => {
  return <BaseUrlContext value={baseUrl}>{children}</BaseUrlContext>;
};

/** Returns the base url (`GW2T_URL`) */
export function useBaseUrl(): string {
  const baseUrl = use(BaseUrlContext);

  if(baseUrl === undefined) {
    throw new Error('useBaseUrl must be used inside BaseUrlProvider');
  }

  return typeof baseUrl === 'string' ? baseUrl : use(baseUrl);
}

/** Returns the absolute url of `href` on the subdomain of `language` */
export function useLocalizedUrl(href: string, language: Language) {
  return localizedUrl(href, language, useBaseUrl());
}
