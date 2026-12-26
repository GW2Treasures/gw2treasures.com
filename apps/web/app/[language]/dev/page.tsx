import { HeroLayout } from '@/components/Layout/HeroLayout';
import { getUser } from '@/lib/getUser';
import { Button, LinkButton } from '@gw2treasures/ui/components/Form/Button';
import { Headline } from '@gw2treasures/ui/components/Headline/Headline';
import Link from 'next/link';
import { database } from '@/lib/database';
import { List } from '@gw2treasures/ui/components/Layout/List';
import { createMetadata } from '@/lib/metadata';
import { PageView } from '@/components/PageView/PageView';
import { Suspense } from 'react';
import { Skeleton } from '@/components/Skeleton/Skeleton';

async function getApplications() {
  const db = await database();
  const user = await getUser();

  const applications = user
    ? await db.application.findMany({ where: { ownerId: user.id }})
    : [];

  return { user, applications };
}

export default function DeveloperPage() {
  return (
    <HeroLayout hero={<Headline id="developer">Developer</Headline>} color="#2c8566" toc>
      <Headline id="services">Services</Headline>
      <List>
        <li><b><Link href="https://gw2.me/">gw2.me</Link></b>: Auth service for your applications</li>
        <li><b><Link href="/dev/icons">Icons</Link></b>: Alternative to render.guildwars2.com with more features.</li>
      </List>

      <Headline id="api">API</Headline>

      <List>
        <li><b><Link href="/dev/api">API</Link></b>: API provided by gw2treasures.com.</li>
      </List>

      <Suspense fallback={<ApplicationsLoading/>}>
        <Applications/>
      </Suspense>

      <PageView page="dev"/>
    </HeroLayout>
  );
}

export const generateMetadata = createMetadata({
  title: 'Developer Resources'
});

async function Applications() {
  const { user, applications } = await getApplications();

  if(!user) {
    return null;
  }

  return (
    <>
      <Headline
        id="applications"
        actions={<LinkButton icon="add" href="/dev/app/create">Create Application</LinkButton>}
      >
        Your applications
      </Headline>

      <List>
        {applications.map(({ id, name }) => (
          <li key={id}><Link href={`/dev/app/${id}`}>{name}</Link></li>
        ))}
      </List>
    </>
  );
}

function ApplicationsLoading() {
  return (
    <>
      <Headline
        id="applications"
        actions={<Button icon="add" disabled>Create Application</Button>}
      >
        Your applications
      </Headline>

      <List>
        <li><Skeleton width={160}/></li>
        <li><Skeleton width={120}/></li>
      </List>
    </>
  );
}
