import { FormatDate } from '@/components/Format/FormatDate';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import { HeroLayout } from '@/components/Layout/HeroLayout';
import { Table } from '@gw2treasures/ui/components/Table/Table';
import { getUser } from '@/lib/getUser';
import { database } from '@/lib/database';
import { redirect } from 'next/navigation';
import { Suspense, cache } from 'react';
import { Accounts } from './accounts';
import { Skeleton } from '@/components/Skeleton/Skeleton';
import { revalidatePath } from 'next/cache';
import { SubmitButton } from '@gw2treasures/ui/components/Form/Buttons/SubmitButton';
import { ExternalLink } from '@gw2treasures/ui/components/Link/ExternalLink';
import { PageView } from '@/components/PageView/PageView';
import { createMetadata } from '@/lib/metadata';
import { now } from '@/lib/now';

// TODO(cache-components): This page reads runtime data outside of `<Suspense>` and has no static shell yet.
// Remove after caching the data with `use cache` or wrapping it in `<Suspense>`.
// See https://nextjs.org/docs/app/guides/migrating-to-cache-components#adopting-incrementally
export const instant = false;

const getUserData = cache(async () => {
  const db = await database();
  const userSession = await getUser();

  if(!userSession) {
    redirect('/login');
  }

  const user = await db.user.findUnique({
    where: { id: userSession.id },
    include: {
      sessions: { orderBy: { lastUsedAt: 'desc' }, where: { expiresAt: { gte: await now() }}},
      providers: true
    },
  });

  if(!user) {
    redirect('/login');
  }

  return {
    sessionId: userSession.session.id,
    user,
  };
});

export default async function ProfilePage() {
  const { sessionId, user } = await getUserData();

  return (
    <HeroLayout hero={<Headline id="profile">{user.name}</Headline>} toc>
      <p>
        You can change your username on your <ExternalLink href="https://gw2.me/profile">gw2.me Profile</ExternalLink>.
      </p>

      <Headline id="accounts">Accounts</Headline>
      <Suspense fallback={<Skeleton/>}>
        <Accounts/>
      </Suspense>

      <Headline id="sessions" actions={<form action={revokeAllSessions}><SubmitButton icon="delete">Revoke all</SubmitButton></form>}>Sessions</Headline>
      <Table>
        <thead>
          <tr>
            <th>Session</th>
            <th>Started</th>
            <th>Last Active</th>
          </tr>
        </thead>
        <tbody>
          {user.sessions.map((session) => (
            <tr key={session.id}>
              <td>{session.info}{session.id === sessionId && ' (Current Session)'}</td>
              <td><FormatDate relative date={session.createdAt}/></td>
              <td>{session.id === sessionId ? 'now' : <FormatDate relative date={session.lastUsedAt}/>}</td>
            </tr>
          ))}
        </tbody>
      </Table>
      <PageView page="profile"/>
    </HeroLayout>
  );
}

export const generateMetadata = createMetadata(async () => {
  const { user } = await getUserData();

  return {
    title: user.name,
  };
});


async function revokeAllSessions() {
  'use server';
  const db = await database();

  const user = await getUser();

  if(!user) {
    return;
  }

  // delete all sessions except current in db
  await db.userSession.deleteMany({
    where: { id: { not: user.session.id }, userId: user.id }
  });

  revalidatePath('/profile');
}
