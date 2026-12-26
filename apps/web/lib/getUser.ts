import 'server-only';

import { cookies, headers } from 'next/headers';
import { database } from './database';
import { cache } from 'react';
import { UserRole } from '@gw2treasures/database';
import { getAuthCookieSettings } from './auth/cookie';
import { now } from './now';

export interface SessionUser {
  id: string,
  name: string,
  roles: UserRole[],
  session: {
    id: string,
    expiresAt?: Date,
  },
}

export const getUser = cache(async function getUser(): Promise<SessionUser | undefined> {
  const sessionId = (await headers()).get('x-gw2t-session');
  const session = await getSessionFromDb(sessionId);

  // attempt to delete the session cookie if a session id is set but the session was not found in the db
  if(sessionId && !session) {
    try {
      (await cookies()).delete(await getAuthCookieSettings());
    } catch {
      // cookies can't be deleted in some contexts, but that is okay
    }
  }

  return session
    ? { ...session.user, session: { id: sessionId!, expiresAt: session.expiresAt ?? undefined }}
    : undefined;
});

async function getSessionFromDb(sessionId: string | null) {
  const db = await database();
  if(!sessionId) {
    return undefined;
  }

  // get the current date
  const currentTime = await now();

  // find matching session that is not expired,
  // update lastUsedAt timestamp,
  // and return with user data
  const [session] = await db.userSession.updateManyAndReturn({
    where: { id: sessionId, OR: [{ expiresAt: { gte: currentTime }}, { expiresAt: null }] },
    data: { lastUsedAt: currentTime },
    select: { expiresAt: true, user: { select: { id: true, name: true, roles: true }}},
  });

  return session;
}
