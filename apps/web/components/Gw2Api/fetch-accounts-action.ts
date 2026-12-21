'use server';
import 'server-only';
import { database } from '@/lib/database';
import { getUser } from '@/lib/getUser';
import { Scope } from '@gw2me/client';
import type { UserProvider } from '@gw2treasures/database';
import { expiresAtFromExpiresIn } from '@/lib/expiresAtFromExpiresIn';
import { type FetchAccountResponse, ErrorCode, type FetchAccessTokenResponse } from './types';
import { getGw2MeClient } from '@/lib/gw2me';
import { isDefined } from '@gw2treasures/helper/is';

export async function fetchAccounts(requiredScopes: Scope[]): Promise<FetchAccountResponse> {
  const db = await database();
  const user = await getUser();

  if(!user) {
    return { error: ErrorCode.NOT_LOGGED_IN };
  }

  const token = await db.userProvider.findFirst({
    where: { userId: user.id, provider: 'gw2.me' }
  });

  if(!token) {
    return { error: ErrorCode.NOT_LOGGED_IN };
  }

  if(requiredScopes.some((scope) => !token.scope.includes(scope))) {
    return { error: ErrorCode.MISSING_PERMISSION };
  }

  const access_token = await ensureActiveAccessToken(token);

  if(!access_token) {
    console.error('Unable to get access_token');
    return { error: ErrorCode.REAUTHORIZE };
  }

  let response;
  try {
    const gw2me = await getGw2MeClient();
    response = await gw2me.api(access_token).accounts();
  } catch(e) {
    console.error(e);
    return { error: ErrorCode.REAUTHORIZE };
  }

  return {
    error: undefined,
    accounts: response.accounts,
    scopes: token.scope as Scope[]
  };
}

export async function fetchAccessTokens(accountIds: string[]): Promise<FetchAccessTokenResponse> {
  const db = await database();
  const user = await getUser();

  if(!user) {
    return { error: ErrorCode.NOT_LOGGED_IN };
  }

  console.log(`[fetchAccessTokens] fetch ${accountIds.length} GW2 api access tokens for ${user.name}`);

  const token = await db.userProvider.findFirst({
    where: { userId: user.id, provider: 'gw2.me' }
  });

  if(!token) {
    return { error: ErrorCode.NOT_LOGGED_IN };
  }

  const gw2meToken = await ensureActiveAccessToken(token);

  if(!gw2meToken) {
    console.error('Unable to get access_token');
    return { error: ErrorCode.REAUTHORIZE };
  }

  const gw2me = await getGw2MeClient();
  const api = gw2me.api(gw2meToken);

  const subtokens = await Promise.all(accountIds.map(
    (accountId) => api.subtoken(accountId)
      .then(({ subtoken, expiresAt }) => [accountId, { accessToken: subtoken, expiresAt: new Date(expiresAt) }] as const)
      .catch((e) => {
        console.error(e);
        return undefined;
      })
  ));

  const responseAsObject = Object.fromEntries(subtokens.filter(isDefined));

  return {
    error: undefined,
    accessTokens: responseAsObject,
  };
}

async function ensureActiveAccessToken({
  accessToken,
  accessTokenExpiresAt,
  refreshToken,
  refreshTokenExpiresAt,
  provider,
  providerAccountId
}: UserProvider) {
  const db = await database();
  const now = new Date();

  if(accessToken && (accessTokenExpiresAt === null || accessTokenExpiresAt > now)) {
    return accessToken;
  }

  if(refreshToken && (refreshTokenExpiresAt === null || refreshTokenExpiresAt > now)) {
    const gw2me = await getGw2MeClient();
    const fresh = await gw2me.refreshToken({ refresh_token: refreshToken });

    await db.userProvider.update({
      where: { provider_providerAccountId: { provider, providerAccountId }},
      data: { accessToken: fresh.access_token, accessTokenExpiresAt: expiresAtFromExpiresIn(fresh.expires_in), refreshToken: fresh.refresh_token }
    });

    return fresh.access_token;
  }

  return undefined;
}
