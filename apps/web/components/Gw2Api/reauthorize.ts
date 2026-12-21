'use server';

import { getGw2MeClient } from '@/lib/gw2me';
import { absoluteUrl, getCurrentUrl } from '@/lib/url';
import { Scope, type AuthorizationUrlParams } from '@gw2me/client';
import { prepareAuthRequest } from '@/app/[language]/login/login.action';
import { redirect } from 'next/navigation';
import 'server-only';

export async function reauthorize(requiredScopes: Scope[], prompt?: AuthorizationUrlParams['prompt']) {
  const currentUrl = await getCurrentUrl();

  // build redirect url
  const redirect_uri = (await absoluteUrl('/auth/callback')).toString();

  // get scopes
  const scopes = Array.from(new Set([Scope.Identify, Scope.Accounts, Scope.Accounts_DisplayName, ...requiredScopes]));

  const auth = await prepareAuthRequest(currentUrl.pathname + currentUrl.search);

  // get gw2.me auth url
  const gw2me = await getGw2MeClient();
  const url = gw2me.getAuthorizationUrl({
    redirect_uri,
    scopes,
    prompt,
    include_granted_scopes: true,
    state: auth.state,
    ...auth.pkce,
  });

  // redirect to gw2.me
  redirect(url);
}
