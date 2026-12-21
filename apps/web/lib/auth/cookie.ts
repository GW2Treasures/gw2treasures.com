import type { ResponseCookie } from 'next/dist/compiled/@edge-runtime/cookies';
import { getBaseUrl } from '../url';

/** Name of session cookie */
export const SessionCookieName = 'gw2t-session';

/** Seconds until auth session expires */
export const expiresIn = 365 * 24 * 60 * 60; // 1 year

/** Base auth cookie settings */
export async function getAuthCookieSettings(): Promise<Omit<ResponseCookie, 'value' | 'expires'>> {
  return {
    name: SessionCookieName,

    domain: '.' + (await getBaseUrl()).hostname,
    sameSite: 'lax',
    httpOnly: true,
    priority: 'high',
    path: '/',

    // always set to secure
    // `localhost` is considered a secure origin so this works even in dev
    secure: true,
  };
}

/** Create auth cookie with session id and expiration timestamp */
export async function authCookie(sessionId: string, expiresAt: Date): Promise<ResponseCookie> {
  return {
    ...await getAuthCookieSettings(),

    value: sessionId,
    expires: expiresAt
  };
}
